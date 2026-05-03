import { describe, it, expect } from 'vitest';
import { resolveFlow } from '../engine/decisionEngine';

describe('Decision Engine', () => {
  it('returns awareness mode for teens', () => {
    const flow = resolveFlow({ ageGroup: 'teen', knowledgeLevel: 'none', userType: 'first_time' });
    expect(flow.focus).toBe('awareness');
    expect(flow.skippableModules).toContain('registration');
    expect(flow.assistantPersona).toBe('friendly_guide');
  });

  it('returns registration-first flow for first-time voters', () => {
    const flow = resolveFlow({ ageGroup: 'young_adult', knowledgeLevel: 'none', userType: 'first_time' });
    expect(flow.focus).toBe('registration');
    expect(flow.recommendedModules).toContain('registration');
    expect(flow.startNode).toBe('intro_welcome');
  });

  it('returns advanced flow for experienced voters', () => {
    const flow = resolveFlow({ ageGroup: 'adult', knowledgeLevel: 'advanced', userType: 'experienced' });
    expect(flow.focus).toBe('advanced_insights');
    expect(flow.skippableModules).toContain('intro');
    expect(flow.assistantPersona).toBe('expert_analyst');
  });

  it('returns comprehensive flow for educators', () => {
    const flow = resolveFlow({ ageGroup: 'adult', knowledgeLevel: 'intermediate', userType: 'educator' });
    expect(flow.focus).toBe('comprehensive');
    expect(flow.skippableModules).toHaveLength(0);
    expect(flow.recommendedModules).toHaveLength(5);
  });

  it('returns practical flow for seniors', () => {
    const flow = resolveFlow({ ageGroup: 'senior', knowledgeLevel: 'basic', userType: 'experienced' });
    expect(flow.focus).toBe('practical');
    expect(flow.assistantPersona).toBe('patient_helper');
    expect(flow.skippableModules).toContain('intro');
  });

  it('returns gap-filling flow for intermediate adults', () => {
    // userType must NOT be first_time — that branch has higher priority in the engine
    const flow = resolveFlow({ ageGroup: 'adult', knowledgeLevel: 'intermediate', userType: 'experienced' });
    expect(flow.focus).toBe('gap_filling');
  });

  it('has a valid startNode in all flows', () => {
    const profiles = [
      { ageGroup: 'teen' as const, knowledgeLevel: 'none' as const, userType: 'first_time' as const },
      { ageGroup: 'young_adult' as const, knowledgeLevel: 'none' as const, userType: 'first_time' as const },
      { ageGroup: 'adult' as const, knowledgeLevel: 'advanced' as const, userType: 'experienced' as const },
      { ageGroup: 'senior' as const, knowledgeLevel: 'basic' as const, userType: 'experienced' as const },
    ];
    profiles.forEach(p => {
      const flow = resolveFlow(p);
      expect(flow.startNode).toBeTruthy();
      expect(typeof flow.startNode).toBe('string');
    });
  });

  it('always returns tips array', () => {
    const flow = resolveFlow({ ageGroup: 'adult', knowledgeLevel: 'none', userType: 'first_time' });
    expect(Array.isArray(flow.tips)).toBe(true);
    expect(flow.tips.length).toBeGreaterThan(0);
  });
});
