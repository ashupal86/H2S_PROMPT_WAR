/**
 * Decision Engine — maps user profile to an optimal learning flow.
 * This is the "brain" that makes the platform feel like an adaptive assistant.
 */

export type AgeGroup = 'teen' | 'young_adult' | 'adult' | 'senior';
export type KnowledgeLevel = 'none' | 'basic' | 'intermediate' | 'advanced';
export type UserType = 'first_time' | 'experienced' | 'activist' | 'educator';

export interface UserProfile {
  ageGroup: AgeGroup;
  knowledgeLevel: KnowledgeLevel;
  userType: UserType;
  state?: string;
}

export interface FlowConfig {
  startNode: string;
  recommendedModules: string[];
  skippableModules: string[];
  assistantPersona: string;
  greeting: string;
  focus: string;
  tips: string[];
}

/** Core decision rules — if/elif tree that mirrors a real decision engine */
export function resolveFlow(profile: UserProfile): FlowConfig {
  const { ageGroup, knowledgeLevel, userType } = profile;

  // ── TEEN (awareness mode) ────────────────────────────────────────────────
  if (ageGroup === 'teen') {
    return {
      startNode: 'intro_welcome',
      recommendedModules: ['intro', 'candidates', 'results'],
      skippableModules: ['registration'], // can't vote yet
      assistantPersona: 'friendly_guide',
      greeting: "Hey! 👋 You're too young to vote yet, but knowing how it works puts you ahead of most adults.",
      focus: 'awareness',
      tips: [
        "You'll be eligible to vote at 18 — start learning now so you're ready!",
        'Understanding elections makes you a smarter citizen even before you vote.',
        'Ask your parents about the last election they voted in.',
      ],
    };
  }

  // ── FIRST-TIME VOTER (registration-first flow) ───────────────────────────
  if (userType === 'first_time' || knowledgeLevel === 'none') {
    return {
      startNode: 'intro_welcome',
      recommendedModules: ['intro', 'registration', 'voting', 'results'],
      skippableModules: ['candidates'],
      assistantPersona: 'step_by_step_guide',
      greeting: `Welcome! 🌟 As a first-time voter, the most important thing is getting registered. Let's do that first.`,
      focus: 'registration',
      tips: [
        'Register at voters.eci.gov.in — takes only 10 minutes.',
        'Bring your Aadhaar card when you go to vote.',
        'Your vote is completely secret — no one can see who you chose.',
      ],
    };
  }

  // ── EXPERIENCED VOTER (skip basics, focus on depth) ─────────────────────
  if (userType === 'experienced' && knowledgeLevel === 'advanced') {
    return {
      startNode: 'intro_types',
      recommendedModules: ['candidates', 'voting', 'results'],
      skippableModules: ['intro', 'registration'],
      assistantPersona: 'expert_analyst',
      greeting: `Welcome back, informed voter! 🎓 You know the basics — let's go deeper into how campaigns, EVMs, and counting really work.`,
      focus: 'advanced_insights',
      tips: [
        'The Model Code of Conduct is often violated — learn to spot it.',
        'NOTA can signal voter dissatisfaction to the ECI.',
        'Counting day trends vs. final results — know the difference.',
      ],
    };
  }

  // ── EDUCATOR / ACTIVIST ─────────────────────────────────────────────────
  if (userType === 'educator' || userType === 'activist') {
    return {
      startNode: 'intro_eci',
      recommendedModules: ['intro', 'registration', 'candidates', 'voting', 'results'],
      skippableModules: [],
      assistantPersona: 'civic_partner',
      greeting: `Hello, civic champion! 🏛️ You're here to learn deeply so you can teach others. We'll cover everything — end to end.`,
      focus: 'comprehensive',
      tips: [
        'ECI has free educational resources for voter awareness drives.',
        'Use this platform to run mock elections in your community.',
        'Systematic voter registration drives have 3x impact vs individual efforts.',
      ],
    };
  }

  // ── INTERMEDIATE (guided flow) ────────────────────────────────────────────
  if (knowledgeLevel === 'intermediate') {
    return {
      startNode: 'intro_eci',
      recommendedModules: ['registration', 'candidates', 'voting', 'results'],
      skippableModules: ['intro'],
      assistantPersona: 'friendly_guide',
      greeting: `Good to see you! 📚 You know the basics. Let's fill the gaps — registration details, EVM simulation, and counting process.`,
      focus: 'gap_filling',
      tips: [
        "Even experienced voters often don't know about NOTA or VVPAT.",
        'Check your voter registration status every year — rolls get updated.',
        'You can vote from any polling booth in your constituency.',
      ],
    };
  }

  // ── SENIOR VOTER ─────────────────────────────────────────────────────────
  if (ageGroup === 'senior') {
    return {
      startNode: 'intro_welcome',
      recommendedModules: ['registration', 'voting'],
      skippableModules: ['intro', 'candidates', 'results'],
      assistantPersona: 'patient_helper',
      greeting: `Welcome! 🙏 We'll keep this simple and clear. Two things matter most: staying registered and knowing the voting process.`,
      focus: 'practical',
      tips: [
        'You can request a postal ballot if you cannot visit the polling booth.',
        'Bring a government photo ID along with your voter card.',
        'Polling booths have wheelchair access and priority queues for senior citizens.',
      ],
    };
  }

  // ── DEFAULT fallback ──────────────────────────────────────────────────────
  return {
    startNode: 'intro_welcome',
    recommendedModules: ['intro', 'registration', 'voting', 'results'],
    skippableModules: [],
    assistantPersona: 'friendly_guide',
    greeting: `Welcome to ElectionIQ! 🗳️ Let's understand how India's democracy works — step by step.`,
    focus: 'general',
    tips: [
      'Complete the intro module first — it sets the foundation.',
      'The EVM simulator is the most popular feature!',
      'You earn XP for every node you complete.',
    ],
  };
}

/** Persona configs — controls assistant panel appearance & tone */
export const PERSONAS: Record<string, { icon: string; name: string; color: string }> = {
  friendly_guide:       { icon: '🤝', name: 'Niti',  color: '#16a34a' },
  step_by_step_guide:   { icon: '🌟', name: 'Arjun', color: '#2563eb' },
  expert_analyst:       { icon: '🎓', name: 'Priya', color: '#7c3aed' },
  civic_partner:        { icon: '🏛️', name: 'Ravi',  color: '#0891b2' },
  patient_helper:       { icon: '🙏', name: 'Amma',  color: '#f97316' },
};
