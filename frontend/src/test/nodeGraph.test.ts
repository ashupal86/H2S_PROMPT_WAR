import { describe, it, expect } from 'vitest';
import nodesData from '../data/nodes.json';

describe('Node Graph Integrity', () => {
  const nodes = nodesData.nodes as Record<string, { id: string; type: string; next?: string[]; moduleId: string }>;
  const modules = nodesData.modules as Array<{ id: string; startNode: string }>;

  it('has no dead-end next links', () => {
    const broken: string[] = [];
    Object.values(nodes).forEach(node => {
      (node.next || []).forEach(nextId => {
        if (!nodes[nextId]) broken.push(`${node.id} → ${nextId}`);
      });
    });
    expect(broken).toHaveLength(0);
  });

  it('all module startNodes exist', () => {
    modules.forEach(m => {
      expect(nodes[m.startNode]).toBeDefined();
    });
  });

  it('all nodes have required fields', () => {
    Object.values(nodes).forEach(node => {
      expect(node.id).toBeTruthy();
      expect(node.type).toBeTruthy();
      expect(node.moduleId).toBeTruthy();
    });
  });

  it('quiz nodes have options', () => {
    Object.values(nodes)
      .filter(n => n.type === 'quiz')
      .forEach(node => {
        const q = node as any;
        expect(q.options).toBeDefined();
        expect(q.options.length).toBeGreaterThan(1);
        const correctOpts = q.options.filter((o: any) => o.correct === true);
        expect(correctOpts.length).toBe(1);
      });
  });

  it('timeline nodes have items', () => {
    Object.values(nodes)
      .filter(n => n.type === 'timeline')
      .forEach(node => {
        const t = node as any;
        expect(t.items).toBeDefined();
        expect(t.items.length).toBeGreaterThan(0);
      });
  });

  it('simulation nodes have candidates', () => {
    Object.values(nodes)
      .filter(n => n.type === 'simulation')
      .forEach(node => {
        const s = node as any;
        expect(s.candidates).toBeDefined();
        expect(s.candidates.length).toBeGreaterThan(0);
      });
  });
});
