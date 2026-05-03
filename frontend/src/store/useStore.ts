import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { resolveFlow, type UserProfile, type FlowConfig } from '../engine/decisionEngine';

const API = import.meta.env.VITE_API_URL || '';

export interface StoreState {
  // Identity
  userId: string;
  userName: string | null;
  ageGroup: string | null;
  knowledgeLevel: string | null;
  userType: string | null;
  language: string;
  state: string | null;
  onboardingComplete: boolean;

  // Progress & gamification
  totalXP: number;
  level: string;
  badges: string[];
  completedNodes: string[];
  streakDays: number;

  // Adaptive flow
  currentFlow: FlowConfig | null;

  // UI state
  currentModuleId: string | null;
  currentNodeId: string | null;
  xpAnimation: boolean;
  newBadge: string | null;

  // Actions
  setOnboarding: (data: {
    userName: string;
    ageGroup: string;
    knowledgeLevel: string;
    userType: string;
    language: string;
    state: string;
  }) => void;
  completeNode: (nodeId: string, xp?: number, badge?: string | null) => Promise<void>;
  navigateToNode: (moduleId: string, nodeId: string) => void;
  setCurrentModule: (moduleId: string) => void;
  isNodeComplete: (nodeId: string) => boolean;
  getLevel: () => string;
  getLevelProgress: () => number;
  resetProgress: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // ── Defaults ────────────────────────────────────────────────────────────
      userId: `user_${Math.random().toString(36).slice(2, 9)}`,
      userName: null,
      ageGroup: null,
      knowledgeLevel: null,
      userType: null,
      language: 'en',
      state: null,
      onboardingComplete: false,
      totalXP: 0,
      level: 'Beginner',
      badges: [],
      completedNodes: [],
      streakDays: 1,
      currentFlow: null,
      currentModuleId: null,
      currentNodeId: null,
      xpAnimation: false,
      newBadge: null,

      // ── Set onboarding + run decision engine ─────────────────────────────
      setOnboarding: ({ userName, ageGroup, knowledgeLevel, userType, language, state }) => {
        const profile: UserProfile = {
          ageGroup: ageGroup as UserProfile['ageGroup'],
          knowledgeLevel: knowledgeLevel as UserProfile['knowledgeLevel'],
          userType: userType as UserProfile['userType'],
          state,
        };
        const flow = resolveFlow(profile);
        set({
          userName,
          ageGroup,
          knowledgeLevel,
          userType,
          language,
          state,
          onboardingComplete: true,
          currentFlow: flow,
        });
      },

      // ── Complete a node, award XP + badge ────────────────────────────────
      completeNode: async (nodeId, xp = 0, badge = null) => {
        const { completedNodes, totalXP, badges, userId } = get();
        if (completedNodes.includes(nodeId)) return;

        const newXP = totalXP + xp;
        const newBadges = badge && !badges.includes(badge) ? [...badges, badge] : badges;
        const newLevel = newXP >= 500 ? 'Responsible Voter' : newXP >= 200 ? 'Aware Citizen' : 'Beginner';

        set({
          completedNodes: [...completedNodes, nodeId],
          totalXP: newXP,
          level: newLevel,
          badges: newBadges,
          xpAnimation: true,
          newBadge: badge || null,
        });

        setTimeout(() => set({ xpAnimation: false, newBadge: null }), 2000);

        try {
          await fetch(`${API}/api/progress`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, nodeId, xp, action: 'complete' }),
          });
        } catch { /* offline-friendly */ }
      },

      navigateToNode: (moduleId, nodeId) => set({ currentModuleId: moduleId, currentNodeId: nodeId }),
      setCurrentModule: (moduleId) => set({ currentModuleId: moduleId }),
      isNodeComplete: (nodeId) => get().completedNodes.includes(nodeId),

      getLevel: () => {
        const xp = get().totalXP;
        if (xp >= 500) return 'Responsible Voter';
        if (xp >= 200) return 'Aware Citizen';
        return 'Beginner';
      },

      getLevelProgress: () => {
        const xp = get().totalXP;
        if (xp >= 500) return 100;
        if (xp >= 200) return Math.round(((xp - 200) / 300) * 100);
        return Math.round((xp / 200) * 100);
      },

      resetProgress: () =>
        set({
          totalXP: 0, level: 'Beginner', badges: [], completedNodes: [],
          currentModuleId: null, currentNodeId: null, onboardingComplete: false,
          currentFlow: null,
        }),
    }),
    {
      name: 'election-edu-store-v2',
      partialize: (s) => ({
        userId: s.userId, userName: s.userName, ageGroup: s.ageGroup,
        knowledgeLevel: s.knowledgeLevel, userType: s.userType,
        language: s.language, state: s.state, onboardingComplete: s.onboardingComplete,
        totalXP: s.totalXP, level: s.level, badges: s.badges,
        completedNodes: s.completedNodes, streakDays: s.streakDays,
        currentFlow: s.currentFlow, currentModuleId: s.currentModuleId,
      }),
    }
  )
);
