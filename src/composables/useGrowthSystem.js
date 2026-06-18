import { computed, reactive, watch } from 'vue';
import { achievements, dailyTasks } from '../data/catalog';
import { getDateKey, getWeekKey, getYesterdayKey } from '../domain/dateRules';
import { applyGrowth, getLevelProgress, getRankScore, DIARY_ENTRY_TYPES } from '../domain/growthRules';
import { createDailyTaskState, createInitialState, createProfile, loadState, saveState, addDiaryEntry } from '../services/storageService';

const SIGN_IN_BASE_EXP = 25;
const SIGN_IN_STREAK_BONUS = 5;
const SIGN_IN_BONUS_CAP = 30;

const state = reactive(loadState());
if (refreshByDate()) {
  saveState(state);
}

watch(
  state,
  (value) => {
    saveState(value);
  },
  { deep: true },
);

export function useGrowthSystem() {
  const currentProfile = computed(() => state.profiles.find((profile) => profile.id === state.currentUserId));
  const activeProfile = computed(
    () => state.profiles.find((profile) => profile.id === state.activeProfileId) || currentProfile.value,
  );
  const taskCards = computed(() =>
    dailyTasks.map((task) => {
      const taskState = state.dailyTasks.find((entry) => entry.id === task.id);
      const progress = taskState?.progress || 0;
      return {
        ...task,
        progress,
        claimed: Boolean(taskState?.claimed),
        completed: progress >= task.goal,
      };
    }),
  );
  const unlockedAchievements = computed(() => achievementDetails(activeProfile.value?.achievementIds || []));
  const lockedAchievements = computed(() =>
    achievements.filter((achievement) => !(activeProfile.value?.achievementIds || []).includes(achievement.id)),
  );
  const weeklyLeaderboard = computed(() =>
    [...state.profiles].sort((a, b) => Number(b.weeklyExp || 0) - Number(a.weeklyExp || 0)),
  );
  const totalLeaderboard = computed(() =>
    [...state.profiles].sort((a, b) => getRankScore(b) - getRankScore(a)),
  );
  const currentProgress = computed(() => getLevelProgress(currentProfile.value?.exp || 0));
  const activeProgress = computed(() => getLevelProgress(activeProfile.value?.exp || 0));
  const todaySignedIn = computed(() => currentProfile.value?.lastSignInDate === state.dateKey);
  const totals = computed(() => ({
    members: state.profiles.length,
    tasks: dailyTasks.length,
    achievements: achievements.length,
    todayClaimed: state.dailyTasks.filter((task) => task.claimed).length,
  }));

  const currentDiaryEntries = computed(() => currentProfile.value?.diaryEntries || []);
  const activeDiaryEntries = computed(() => activeProfile.value?.diaryEntries || []);

  const availableMonths = computed(() => {
    const entries = currentDiaryEntries.value;
    const months = new Set();
    entries.forEach((entry) => {
      const date = new Date(entry.timestamp);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.add(monthKey);
    });
    return Array.from(months).sort().reverse();
  });

  function updateProfile(payload) {
    if (!currentProfile.value) return;
    currentProfile.value.nickname = payload.nickname?.trim() || currentProfile.value.nickname;
    currentProfile.value.avatar = payload.avatar || '';
    currentProfile.value.lastActiveAt = new Date().toISOString();
  }

  function registerProfile(payload) {
    const profile = createProfile({
      nickname: payload.nickname?.trim() || '新成员',
      avatar: payload.avatar || '',
    });
    state.profiles.unshift(profile);
    state.currentUserId = profile.id;
    state.activeProfileId = profile.id;
    resetDailyTasks();

    addDiaryEntry(profile, DIARY_ENTRY_TYPES.REGISTER, {
      nickname: profile.nickname,
    });
    profile.dailyExpRecords = { [state.dateKey]: 0 };
  }

  function selectProfile(profileId) {
    state.activeProfileId = profileId;
  }

  function addTaskProgress(taskId) {
    const catalogTask = dailyTasks.find((task) => task.id === taskId);
    const taskState = state.dailyTasks.find((task) => task.id === taskId);
    if (!catalogTask || !taskState || taskState.claimed) return;
    taskState.progress = Math.min(catalogTask.goal, taskState.progress + 1);
  }

  function claimTask(taskId) {
    const catalogTask = dailyTasks.find((task) => task.id === taskId);
    const taskState = state.dailyTasks.find((task) => task.id === taskId);
    if (!catalogTask || !taskState || !currentProfile.value) return;
    if (taskState.claimed || taskState.progress < catalogTask.goal) return;

    grantExp(catalogTask.exp);
    taskState.claimed = true;
    currentProfile.value.stats.completedTasks += 1;
  }

  function signIn() {
    if (!currentProfile.value || todaySignedIn.value) return;

    const yesterdayKey = getYesterdayKey();
    const continued = currentProfile.value.lastSignInDate === yesterdayKey;
    const streak = continued ? currentProfile.value.stats.signInStreak + 1 : 1;
    const bonus = Math.min(SIGN_IN_BONUS_CAP, Math.max(0, streak - 1) * SIGN_IN_STREAK_BONUS);
    const oldBestStreak = currentProfile.value.stats.bestSignInStreak;

    currentProfile.value.lastSignInDate = state.dateKey;
    currentProfile.value.stats.signInStreak = streak;
    currentProfile.value.stats.bestSignInStreak = Math.max(oldBestStreak, streak);
    currentProfile.value.stats.totalSignIns += 1;

    if (streak > oldBestStreak) {
      addDiaryEntry(currentProfile.value, DIARY_ENTRY_TYPES.BEST_SIGN_IN_STREAK, {
        streak,
      });
    }

    grantExp(SIGN_IN_BASE_EXP + bonus);
  }

  function resetAll() {
    Object.assign(state, createInitialState());
  }

  function grantExp(amount) {
    const profile = currentProfile.value;
    if (!profile) return;

    const oldLevel = profile.level;
    const oldAchievementIds = [...(profile.achievementIds || [])];
    const todayKey = state.dateKey;

    if (!profile.dailyExpRecords) {
      profile.dailyExpRecords = {};
    }
    profile.dailyExpRecords[todayKey] = (profile.dailyExpRecords[todayKey] || 0) + Number(amount || 0);

    const oldBestDailyExp = profile.stats.bestDailyExp || 0;
    const todayTotal = profile.dailyExpRecords[todayKey];
    if (todayTotal > oldBestDailyExp) {
      profile.stats.bestDailyExp = todayTotal;

      const todayEntries = [];
      for (let i = profile.diaryEntries.length - 1; i >= 0; i--) {
        const entry = profile.diaryEntries[i];
        if (entry.type !== DIARY_ENTRY_TYPES.BEST_DAILY_EXP) continue;
        const entryDate = new Date(entry.timestamp);
        const entryDateKey = `${entryDate.getFullYear()}-${String(entryDate.getMonth() + 1).padStart(2, '0')}-${String(entryDate.getDate()).padStart(2, '0')}`;
        if (entryDateKey === todayKey) {
          todayEntries.unshift({ entry, index: i });
        }
      }

      let preservedNote = '';
      for (const { entry } of todayEntries) {
        if (entry.note && entry.note.trim()) {
          preservedNote = entry.note;
        }
      }
      for (let i = todayEntries.length - 1; i >= 0; i--) {
        profile.diaryEntries.splice(todayEntries[i].index, 1);
      }

      const newEntry = addDiaryEntry(profile, DIARY_ENTRY_TYPES.BEST_DAILY_EXP, {
        exp: todayTotal,
      });
      newEntry.note = preservedNote;
    }

    const nextProfile = applyGrowth(profile, amount);
    Object.assign(profile, nextProfile, {
      weeklyExp: Number(profile.weeklyExp || 0) + Number(amount || 0),
      lastActiveAt: new Date().toISOString(),
    });

    const newLevel = profile.level;
    if (newLevel > oldLevel) {
      for (let level = oldLevel + 1; level <= newLevel; level++) {
        addDiaryEntry(profile, DIARY_ENTRY_TYPES.LEVEL_UP, {
          fromLevel: level - 1,
          toLevel: level,
        });
      }
    }

    const newAchievementIds = profile.achievementIds || [];
    const newlyUnlocked = newAchievementIds.filter((id) => !oldAchievementIds.includes(id));
    newlyUnlocked.forEach((achievementId) => {
      const achievement = achievements.find((a) => a.id === achievementId);
      if (achievement) {
        addDiaryEntry(profile, DIARY_ENTRY_TYPES.ACHIEVEMENT_UNLOCK, {
          achievementId: achievement.id,
          achievementName: achievement.name,
          achievementIcon: achievement.icon,
          achievementLevel: achievement.level,
          achievementDescription: achievement.description,
        });
      }
    });
  }

  function updateDiaryNote(entryId, note) {
    const profile = currentProfile.value;
    if (!profile) return;
    const entry = profile.diaryEntries.find((e) => e.id === entryId);
    if (entry) {
      entry.note = note;
    }
  }

  function getDiaryEntriesByMonth(monthKey) {
    const entries = currentDiaryEntries.value;
    if (!monthKey) return entries;
    return entries.filter((entry) => {
      const date = new Date(entry.timestamp);
      const entryMonthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      return entryMonthKey === monthKey;
    });
  }

  return {
    state,
    achievements,
    currentProfile,
    activeProfile,
    taskCards,
    unlockedAchievements,
    lockedAchievements,
    weeklyLeaderboard,
    totalLeaderboard,
    currentProgress,
    activeProgress,
    todaySignedIn,
    totals,
    currentDiaryEntries,
    activeDiaryEntries,
    availableMonths,
    signInReward: SIGN_IN_BASE_EXP,
    updateProfile,
    registerProfile,
    selectProfile,
    addTaskProgress,
    claimTask,
    signIn,
    resetAll,
    updateDiaryNote,
    getDiaryEntriesByMonth,
  };
}

function refreshByDate() {
  const todayKey = getDateKey();
  const weekKey = getWeekKey();
  let changed = false;

  if (state.dateKey !== todayKey) {
    state.dateKey = todayKey;
    resetDailyTasks();
    changed = true;
  }

  if (state.weekKey !== weekKey) {
    state.weekKey = weekKey;
    state.profiles.forEach((profile) => {
      profile.weeklyExp = 0;
    });
    changed = true;
  }

  return changed;
}

function resetDailyTasks() {
  state.dailyTasks = createDailyTaskState();
}

function achievementDetails(ids) {
  return ids
    .map((id) => achievements.find((achievement) => achievement.id === id))
    .filter(Boolean)
    .sort((a, b) => a.level - b.level);
}
