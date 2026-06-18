<template>
  <div class="app-shell">
    <header class="app-header">
      <div>
        <p class="eyebrow">Community Growth</p>
        <h1>社区任务与成就成长系统</h1>
        <p class="subtle">完成每日任务、连续签到、升级解锁徽章，并查看社区成员成长排名。</p>
      </div>
      <div class="stat-strip">
        <div>
          <strong>{{ totals.members }}</strong>
          <span>成员</span>
        </div>
        <div>
          <strong>{{ totals.tasks }}</strong>
          <span>每日任务</span>
        </div>
        <div>
          <strong>{{ totals.achievements }}</strong>
          <span>成就徽章</span>
        </div>
        <div>
          <strong>{{ totals.todayClaimed }}</strong>
          <span>今日领取</span>
        </div>
      </div>
    </header>

    <main class="app-main">
      <section class="workspace">
        <div class="left-column">
          <ProfileEditor
            :profile="currentProfile"
            :progress="currentProgress"
            :today-signed-in="todaySignedIn"
            :sign-in-reward="signInReward"
            @update="updateProfile"
            @register="registerProfile"
            @sign-in="signIn"
            @reset="resetAll"
          />
          <GrowthDiary
            :entries="currentDiaryEntries"
            :months="availableMonths"
            :profile="currentProfile"
            :get-entries-by-month="getDiaryEntriesByMonth"
            @update-note="updateDiaryNote"
          />
          <TaskBoard :tasks="taskCards" @progress="addTaskProgress" @claim="claimTask" />
          <AchievementGallery
            :unlocked="unlockedAchievements"
            :locked="lockedAchievements"
            :total="achievements.length"
          />
        </div>

        <aside class="right-column">
          <MemberProfile
            :profile="activeProfile"
            :progress="activeProgress"
            :achievements="unlockedAchievements"
          />
          <LeaderboardPanel
            :weekly="weeklyLeaderboard"
            :total="totalLeaderboard"
            :active-profile-id="activeProfile.id"
            @select="selectProfile"
          />
        </aside>
      </section>
    </main>
  </div>
</template>

<script setup>
import AchievementGallery from './components/AchievementGallery.vue';
import GrowthDiary from './components/GrowthDiary.vue';
import LeaderboardPanel from './components/LeaderboardPanel.vue';
import MemberProfile from './components/MemberProfile.vue';
import ProfileEditor from './components/ProfileEditor.vue';
import TaskBoard from './components/TaskBoard.vue';
import { useGrowthSystem } from './composables/useGrowthSystem';

const {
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
  availableMonths,
  signInReward,
  updateProfile,
  registerProfile,
  selectProfile,
  addTaskProgress,
  claimTask,
  signIn,
  resetAll,
  updateDiaryNote,
  getDiaryEntriesByMonth,
} = useGrowthSystem();
</script>
