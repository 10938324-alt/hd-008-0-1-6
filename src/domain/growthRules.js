import { achievements, LEVEL_STEP_EXP, MAX_LEVEL } from '../data/catalog';

export const DIARY_ENTRY_TYPES = {
  REGISTER: 'register',
  LEVEL_UP: 'level_up',
  ACHIEVEMENT_UNLOCK: 'achievement_unlock',
  BEST_SIGN_IN_STREAK: 'best_sign_in_streak',
  BEST_DAILY_EXP: 'best_daily_exp',
};

export const DIARY_ENTRY_ICONS = {
  [DIARY_ENTRY_TYPES.REGISTER]: '🎉',
  [DIARY_ENTRY_TYPES.LEVEL_UP]: '⬆️',
  [DIARY_ENTRY_TYPES.ACHIEVEMENT_UNLOCK]: '🏅',
  [DIARY_ENTRY_TYPES.BEST_SIGN_IN_STREAK]: '🔥',
  [DIARY_ENTRY_TYPES.BEST_DAILY_EXP]: '⚡',
};

export function createDiaryEntry(type, data = {}) {
  return {
    id: crypto.randomUUID(),
    type,
    timestamp: new Date().toISOString(),
    data,
    note: '',
  };
}

export function getLevelFromExp(exp) {
  const safeExp = Math.max(0, Number(exp || 0));
  return Math.min(MAX_LEVEL, Math.floor(safeExp / LEVEL_STEP_EXP) + 1);
}

export function getExpForLevel(level) {
  const safeLevel = Math.min(MAX_LEVEL, Math.max(1, Number(level || 1)));
  return (safeLevel - 1) * LEVEL_STEP_EXP;
}

export function getLevelProgress(exp) {
  const level = getLevelFromExp(exp);
  if (level >= MAX_LEVEL) {
    return { level, current: LEVEL_STEP_EXP, required: LEVEL_STEP_EXP, percent: 100 };
  }

  const levelStart = getExpForLevel(level);
  const current = Math.max(0, Number(exp || 0) - levelStart);
  return {
    level,
    current,
    required: LEVEL_STEP_EXP,
    percent: Math.min(100, Math.round((current / LEVEL_STEP_EXP) * 100)),
  };
}

export function getUnlockedAchievements(level) {
  return achievements.filter((achievement) => achievement.level <= level);
}

export function applyGrowth(profile, expGain) {
  const nextExp = Math.max(0, Number(profile.exp || 0) + Number(expGain || 0));
  const nextLevel = getLevelFromExp(nextExp);
  return {
    ...profile,
    exp: nextExp,
    level: nextLevel,
    achievementIds: getUnlockedAchievements(nextLevel).map((achievement) => achievement.id),
  };
}

export function getRankScore(profile) {
  return Number(profile.level || 1) * 100000 + Number(profile.exp || 0);
}

export function normalizeProfile(profile) {
  const exp = Math.max(0, Number(profile.exp || 0));
  const level = getLevelFromExp(exp);
  return {
    ...profile,
    exp,
    level,
    achievementIds: getUnlockedAchievements(level).map((achievement) => achievement.id),
  };
}
