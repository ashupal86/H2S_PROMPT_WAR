import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { z } from 'zod';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

// ─── Load node graph ──────────────────────────────────────────────────────────
const graphData = JSON.parse(
  readFileSync(join(__dirname, 'data/nodes.json'), 'utf-8')
);

// ─── Zod schemas ──────────────────────────────────────────────────────────────
const ProgressSchema = z.object({
  userId: z.string().min(3).max(64).regex(/^[a-zA-Z0-9_-]+$/),
  moduleId: z.string().min(2).max(32).regex(/^[a-z_]+$/),
  nodeId: z.string().min(2).max(64).regex(/^[a-z_0-9]+$/),
  action: z.enum(['view', 'complete', 'quiz_answer', 'simulation_done']).default('view'),
  score: z.number().min(0).max(100).optional(),
  xp: z.number().min(0).max(500).optional(),
});

// ─── In-memory stores (swap for Firestore in production) ─────────────────────
const progressStore = new Map();
const analyticsEvents = [];

// ─── Build Fastify app ────────────────────────────────────────────────────────
const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    ...(process.env.NODE_ENV === 'production'
      ? {} // GCP Cloud Logging picks up stdout JSON
      : { transport: { target: 'pino-pretty', options: { colorize: true } } }),
  },
  trustProxy: true,
});

// ─── Plugins ──────────────────────────────────────────────────────────────────
await app.register(helmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
});

await app.register(cors, {
  origin: ALLOWED_ORIGIN === '*' ? true : ALLOWED_ORIGIN.split(','),
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

await app.register(rateLimit, {
  global: true,
  max: 200,
  timeWindow: '1 minute',
  errorResponseBuilder: () => ({
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Slow down — you are sending requests too fast.',
  }),
});

// ─── Helper: sanitise string against XSS ─────────────────────────────────────
function sanitise(str) {
  return String(str)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

// ─── Helper: get or init user progress ────────────────────────────────────────
function getUserProgress(userId) {
  if (!progressStore.has(userId)) {
    progressStore.set(userId, { completedNodes: [], totalXP: 0, badges: [] });
  }
  return progressStore.get(userId);
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health check (required by Cloud Run)
app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

// List modules
app.get('/api/modules', {
  config: { rateLimit: { max: 300, timeWindow: '1 minute' } },
}, async () => ({ modules: graphData.modules }));

// Get single node
app.get('/api/nodes/:id', {
  schema: { params: { type: 'object', properties: { id: { type: 'string', pattern: '^[a-z_0-9]+$' } }, required: ['id'] } },
}, async (req, reply) => {
  const node = graphData.nodes[req.params.id];
  if (!node) return reply.status(404).send({ error: 'Node not found' });
  return node;
});

// Get all nodes for a module
app.get('/api/modules/:moduleId/nodes', {
  schema: { params: { type: 'object', properties: { moduleId: { type: 'string', pattern: '^[a-z_]+$' } }, required: ['moduleId'] } },
}, async (req, reply) => {
  const nodes = Object.values(graphData.nodes).filter(n => n.moduleId === req.params.moduleId);
  if (!nodes.length) return reply.status(404).send({ error: 'Module not found' });
  return { nodes };
});

// Validate graph integrity
app.get('/api/graph/validate', async () => {
  const issues = [];
  Object.values(graphData.nodes).forEach(node => {
    (node.next || []).forEach(nextId => {
      if (!graphData.nodes[nextId]) {
        issues.push({ nodeId: node.id, brokenLink: nextId });
      }
    });
  });
  return { valid: issues.length === 0, issues };
});

// Post progress (with Zod validation)
app.post('/api/progress', {
  config: { rateLimit: { max: 120, timeWindow: '1 minute' } },
}, async (req, reply) => {
  const parsed = ProgressSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply.status(400).send({
      error: 'Validation failed',
      details: parsed.error.flatten().fieldErrors,
    });
  }

  const { userId, moduleId, nodeId, action, score, xp } = parsed.data;
  const progress = getUserProgress(userId);

  if (!progress.completedNodes.includes(nodeId)) {
    progress.completedNodes.push(nodeId);
    progress.totalXP += xp || 0;

    const node = graphData.nodes[nodeId];
    if (node?.type === 'completion' && node?.badge && !progress.badges.includes(node.badge)) {
      progress.badges.push(node.badge);
    }
  }

  // Analytics event (sanitised)
  analyticsEvents.push({
    userId: sanitise(userId),
    moduleId: sanitise(moduleId),
    nodeId: sanitise(nodeId),
    action,
    score,
    ts: Date.now(),
  });

  return { success: true, progress };
});

// Dashboard
app.get('/api/dashboard/:userId', {
  schema: { params: { type: 'object', properties: { userId: { type: 'string', pattern: '^[a-zA-Z0-9_-]+$' } }, required: ['userId'] } },
}, async (req) => {
  const progress = getUserProgress(req.params.userId);
  const totalNodes = Object.keys(graphData.nodes).length;
  const xp = progress.totalXP;

  const moduleStats = graphData.modules.map(m => {
    const moduleNodes = Object.values(graphData.nodes).filter(n => n.moduleId === m.id);
    const completed = moduleNodes.filter(n => progress.completedNodes.includes(n.id)).length;
    return {
      moduleId: m.id,
      title: m.title,
      icon: m.icon,
      total: moduleNodes.length,
      completed,
      pct: Math.round((completed / moduleNodes.length) * 100),
    };
  });

  return {
    userId: req.params.userId,
    totalXP: xp,
    level: xp >= 500 ? 'Responsible Voter' : xp >= 200 ? 'Aware Citizen' : 'Beginner',
    completionPct: Math.round((progress.completedNodes.length / totalNodes) * 100),
    badges: progress.badges,
    moduleStats,
  };
});

// Analytics summary
app.get('/api/analytics', async () => {
  const dropOff = {};
  analyticsEvents.forEach(e => { dropOff[e.nodeId] = (dropOff[e.nodeId] || 0) + 1; });
  const quizEvents = analyticsEvents.filter(e => e.action === 'quiz_answer');
  const avgScore = quizEvents.length
    ? quizEvents.reduce((s, e) => s + (e.score || 0), 0) / quizEvents.length
    : 0;
  return {
    totalEvents: analyticsEvents.length,
    avgQuizScore: avgScore.toFixed(2),
    dropOffByNode: dropOff,
    uniqueUsers: new Set(analyticsEvents.map(e => e.userId)).size,
  };
});

// ─── Serve frontend dist (in production combined image) ───────────────────────
const frontendDist = join(__dirname, '../../frontend/dist');
if (existsSync(frontendDist)) {
  const { default: serveStatic } = await import('@fastify/static');
  await app.register(serveStatic, { root: frontendDist, prefix: '/' });
  app.setNotFoundHandler((_req, reply) => {
    reply.sendFile('index.html');
  });
}

// ─── Start ────────────────────────────────────────────────────────────────────
try {
  await app.listen({ port: PORT, host: '0.0.0.0' });
  app.log.info(`🗳️  ElectionIQ API running on port ${PORT}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
