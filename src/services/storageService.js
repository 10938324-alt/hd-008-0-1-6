import { dailyTasks, achievements } from '../data/catalog';
import { getDateKey, getWeekKey } from '../domain/dateRules';
import { normalizeProfile, DIARY_ENTRY_TYPES, createDiaryEntry } from '../domain/growthRules';

const STORAGE_KEY = 'community-growth-system-v1';

export function createInitialState() {
  const now = new Date();
  const todayKey = getDateKey(now);

  const user1 = createProfile({
    id: 'user-1',
    nickname: '当前用户',
    exp: 0,
    avatar: '',
    stats: {
      completedTasks: 0,
      signInStreak: 0,
      bestSignInStreak: 0,
      totalSignIns: 0,
      bestDailyExp: 0,
    },
  });
  user1.diaryEntries = generateMockDiaryEntries(user1, now);
  user1.dailyExpRecords = { [todayKey]: 0 };

  const user2 = createProfile({
    id: 'user-2',
    nickname: '林小满',
    exp: 740,
    avatar: '',
    weeklyExp: 180,
    lastActiveAt: new Date(now.getTime() - 3600000).toISOString(),
    stats: {
      completedTasks: 16,
      signInStreak: 5,
      bestSignInStreak: 8,
      totalSignIns: 18,
      bestDailyExp: 170,
    },
  });
  user2.diaryEntries = generateMockDiaryEntries(user2, now);
  user2.dailyExpRecords = generateDailyExpRecords(user2, now);

  const user3 = createProfile({
    id: 'user-3',
    nickname: '社区阿哲',
    exp: 1380,
    avatar: '',
    weeklyExp: 260,
    lastActiveAt: new Date(now.getTime() - 7200000).toISOString(),
    stats: {
      completedTasks: 28,
      signInStreak: 3,
      bestSignInStreak: 12,
      totalSignIns: 32,
      bestDailyExp: 210,
    },
  });
  user3.diaryEntries = generateMockDiaryEntries(user3, now);
  user3.dailyExpRecords = generateDailyExpRecords(user3, now);

  const user4 = createProfile({
    id: 'user-4',
    nickname: '晚风记录员',
    exp: 2320,
    avatar: '',
    weeklyExp: 90,
    lastActiveAt: new Date(now.getTime() - 10800000).toISOString(),
    stats: {
      completedTasks: 45,
      signInStreak: 1,
      bestSignInStreak: 15,
      totalSignIns: 53,
      bestDailyExp: 250,
    },
  });
  user4.diaryEntries = generateMockDiaryEntries(user4, now);
  user4.dailyExpRecords = generateDailyExpRecords(user4, now);

  return {
    currentUserId: 'user-1',
    activeProfileId: 'user-1',
    dateKey: todayKey,
    weekKey: getWeekKey(now),
    dailyTasks: createDailyTaskState(),
    profiles: [user1, user2, user3, user4],
  };
}

function generateDailyExpRecords(profile, now) {
  const records = {};
  const days = Math.min(30, Math.floor(profile.exp / 50) + 5);
  for (let i = 0; i < days; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateKey = getDateKey(date);
    records[dateKey] = Math.floor(Math.random() * 120 + 30);
  }
  records[getDateKey(now)] = Math.floor(Math.random() * 80 + 20);
  return records;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    console.warn('读取社区成长系统数据失败，已使用初始数据。', error);
    return createInitialState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}

export function createDailyTaskState() {
  return dailyTasks.map((task) => ({
    id: task.id,
    progress: 0,
    claimed: false,
  }));
}

export function createProfile(payload = {}) {
  return normalizeProfile({
    id: payload.id || crypto.randomUUID(),
    nickname: payload.nickname || '新成员',
    avatar: payload.avatar || '',
    exp: Number(payload.exp || 0),
    weeklyExp: Number(payload.weeklyExp || 0),
    lastSignInDate: payload.lastSignInDate || '',
    lastActiveAt: payload.lastActiveAt || new Date().toISOString(),
    stats: {
      completedTasks: Number(payload.stats?.completedTasks || 0),
      signInStreak: Number(payload.stats?.signInStreak || 0),
      bestSignInStreak: Number(payload.stats?.bestSignInStreak || 0),
      totalSignIns: Number(payload.stats?.totalSignIns || 0),
      bestDailyExp: Number(payload.stats?.bestDailyExp || 0),
    },
    diaryEntries: Array.isArray(payload.diaryEntries) ? payload.diaryEntries : [],
    dailyExpRecords: payload.dailyExpRecords || {},
  });
}

export function addDiaryEntry(profile, type, data = {}) {
  const entry = createDiaryEntry(type, data);
  profile.diaryEntries.unshift(entry);
  return entry;
}

export function generateMockDiaryEntries(profile, baseDate) {
  const entries = [];
  const level = profile.level || 1;
  const bestStreak = profile.stats?.bestSignInStreak || 0;
  const bestDailyExp = profile.stats?.bestDailyExp || 0;
  const registerDate = new Date(baseDate.getTime() - Math.floor(Math.random() * 30 + 15) * 24 * 60 * 60 * 1000);

  entries.push({
    ...createDiaryEntry(DIARY_ENTRY_TYPES.REGISTER, {
      nickname: profile.nickname,
    }),
    timestamp: registerDate.toISOString(),
    note: '',
  });

  for (let l = 2; l <= level; l++) {
    const daysAfterRegister = Math.floor((l - 1) * 3 + Math.random() * 2);
    const levelDate = new Date(registerDate.getTime() + daysAfterRegister * 24 * 60 * 60 * 1000);
    const achievement = achievements.find(a => a.level === l);
    entries.push({
      ...createDiaryEntry(DIARY_ENTRY_TYPES.LEVEL_UP, {
        fromLevel: l - 1,
        toLevel: l,
      }),
      timestamp: levelDate.toISOString(),
      note: '',
    });
    if (achievement) {
      entries.push({
        ...createDiaryEntry(DIARY_ENTRY_TYPES.ACHIEVEMENT_UNLOCK, {
          achievementId: achievement.id,
          achievementName: achievement.name,
          achievementIcon: achievement.icon,
          achievementLevel: achievement.level,
          achievementDescription: achievement.description,
        }),
        timestamp: levelDate.toISOString(),
        note: '',
      });
    }
  }

  if (bestStreak > 0) {
    const streakDate = new Date(baseDate.getTime() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000);
    entries.push({
      ...createDiaryEntry(DIARY_ENTRY_TYPES.BEST_SIGN_IN_STREAK, {
        streak: bestStreak,
      }),
      timestamp: streakDate.toISOString(),
      note: '',
    });
  }

  if (bestDailyExp > 0) {
    const expDate = new Date(baseDate.getTime() - Math.floor(Math.random() * 10) * 24 * 60 * 60 * 1000);
    entries.push({
      ...createDiaryEntry(DIARY_ENTRY_TYPES.BEST_DAILY_EXP, {
        exp: bestDailyExp,
      }),
      timestamp: expDate.toISOString(),
      note: '',
    });
  }

  entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return entries;
}

function normalizeState(state) {
  const initialState = createInitialState();
  const profiles = Array.isArray(state.profiles) && state.profiles.length
    ? state.profiles.map((profile) => cleanDiaryEntries(createProfile(profile)))
    : initialState.profiles;
  return {
    ...initialState,
    ...state,
    dailyTasks: normalizeDailyTasks(state.dailyTasks),
    profiles,
  };
}

function cleanDiaryEntries(profile) {
  if (!Array.isArray(profile.diaryEntries) || profile.diaryEntries.length === 0) {
    return profile;
  }

  const bestExpByDate = new Map();
  const otherEntries = [];

  for (const entry of profile.diaryEntries) {
    if (entry.type !== DIARY_ENTRY_TYPES.BEST_DAILY_EXP) {
      otherEntries.push(entry);
      continue;
    }
    const entryDate = new Date(entry.timestamp);
    const dateKey = `${entryDate.getFullYear()}-${String(entryDate.getMonth() + 1).padStart(2, '0')}-${String(entryDate.getDate()).padStart(2, '0')}`;
    if (!bestExpByDate.has(dateKey)) {
      bestExpByDate.set(dateKey, { ...entry });
    } else {
      const existing = bestExpByDate.get(dateKey);
      const newExp = Number(entry.data?.exp || 0);
      const oldExp = Number(existing.data?.exp || 0);
      if (newExp >= oldExp) {
        const preservedNote = existing.note && existing.note.trim() ? existing.note : entry.note;
        bestExpByDate.set(dateKey, { ...entry, note: preservedNote });
      } else if (entry.note && entry.note.trim() && !existing.note) {
        existing.note = entry.note;
      }
    }
  }

  const bestExpEntries = Array.from(bestExpByDate.values());
  profile.diaryEntries = [...otherEntries, ...bestExpEntries].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
  );

  return profile;
}

function normalizeDailyTasks(tasks = []) {
  return dailyTasks.map((task) => {
    const saved = tasks.find((entry) => entry.id === task.id);
    return {
      id: task.id,
      progress: Math.min(task.goal, Math.max(0, Number(saved?.progress || 0))),
      claimed: Boolean(saved?.claimed),
    };
  });
}
