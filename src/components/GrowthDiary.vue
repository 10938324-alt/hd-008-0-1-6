<template>
  <section class="panel">
    <div class="panel-heading">
      <div>
        <p class="eyebrow">成长日记</p>
        <h2>我的成长足迹</h2>
      </div>
      <span class="count-badge">共 {{ diaryEntries.length }} 条记录</span>
    </div>

    <div class="diary-stats">
      <div class="diary-stat">
        <strong>{{ totalExp }}</strong>
        <span>累计经验</span>
      </div>
      <div class="diary-stat">
        <strong>{{ bestSignInStreak }}</strong>
        <span>最高连续签到</span>
      </div>
      <div class="diary-stat">
        <strong>{{ bestDailyExp }}</strong>
        <span>单日最高经验</span>
      </div>
      <div class="diary-stat">
        <strong>{{ unlockedAchievements }}</strong>
        <span>已解锁成就</span>
      </div>
    </div>

    <div class="filter-bar">
      <label class="filter-label">
        <span>按月筛选</span>
        <select v-model="selectedMonth" class="filter-select">
          <option value="">全部时间</option>
          <option v-for="month in months" :key="month" :value="month">
            {{ formatMonth(month) }}
          </option>
        </select>
      </label>
    </div>

    <div class="timeline" v-if="filteredEntries.length > 0">
      <div
        v-for="(entry, index) in filteredEntries"
        :key="entry.id"
        class="timeline-item"
        :class="{ 'first-item': index === 0 }"
      >
        <div class="timeline-dot">
          <span class="timeline-icon">{{ getEntryIcon(entry.type) }}</span>
        </div>
        <div class="timeline-content">
          <div class="timeline-header">
            <h3 class="timeline-title">{{ getEntryTitle(entry) }}</h3>
            <span class="timeline-date">{{ formatDate(entry.timestamp) }}</span>
          </div>
          <p class="timeline-description">{{ getEntryDescription(entry) }}</p>

          <div class="note-section">
            <div v-if="!editingNoteId || editingNoteId !== entry.id" class="note-display">
              <p v-if="entry.note" class="note-text">"{{ entry.note }}"</p>
              <button class="icon-button note-button" @click="startEditingNote(entry.id)">
                {{ entry.note ? '✏️ 编辑备注' : '📝 添加备注' }}
              </button>
            </div>
            <div v-else class="note-edit">
              <textarea
                v-model="noteText"
                class="note-textarea"
                placeholder="记录下这一刻的感受..."
                rows="2"
              ></textarea>
              <div class="note-actions">
                <button class="primary-button" @click="saveNote(entry.id)">保存</button>
                <button class="ghost-button" @click="cancelEditingNote">取消</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <p class="empty-icon">📔</p>
      <h3>暂无成长记录</h3>
      <p class="subtle">完成任务、签到升级后，这里会自动记录你的每一个成长瞬间。</p>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import { DIARY_ENTRY_TYPES, DIARY_ENTRY_ICONS } from '../domain/growthRules';

const props = defineProps({
  entries: { type: Array, required: true },
  months: { type: Array, required: true },
  profile: { type: Object, required: true },
  getEntriesByMonth: { type: Function, required: true },
});

const emit = defineEmits(['update-note']);

const selectedMonth = ref('');
const editingNoteId = ref(null);
const noteText = ref('');

const diaryEntries = computed(() => props.entries);

const filteredEntries = computed(() => {
  return props.getEntriesByMonth(selectedMonth.value);
});

const totalExp = computed(() => props.profile?.exp || 0);
const bestSignInStreak = computed(() => props.profile?.stats?.bestSignInStreak || 0);
const bestDailyExp = computed(() => props.profile?.stats?.bestDailyExp || 0);
const unlockedAchievements = computed(() => (props.profile?.achievementIds || []).length);

function getEntryIcon(type) {
  return DIARY_ENTRY_ICONS[type] || '📌';
}

function getEntryTitle(entry) {
  switch (entry.type) {
    case DIARY_ENTRY_TYPES.REGISTER:
      return '🎉 加入社区';
    case DIARY_ENTRY_TYPES.LEVEL_UP:
      return `⬆️ 升级到 Lv.${entry.data.toLevel}`;
    case DIARY_ENTRY_TYPES.ACHIEVEMENT_UNLOCK:
      return `🏅 解锁成就：${entry.data.achievementName}`;
    case DIARY_ENTRY_TYPES.BEST_SIGN_IN_STREAK:
      return `🔥 连续签到 ${entry.data.streak} 天`;
    case DIARY_ENTRY_TYPES.BEST_DAILY_EXP:
      return `⚡ 单日获得 ${entry.data.exp} 经验`;
    default:
      return '📌 成长记录';
  }
}

function getEntryDescription(entry) {
  switch (entry.type) {
    case DIARY_ENTRY_TYPES.REGISTER:
      return `${entry.data.nickname} 正式加入社区，开启成长之旅。`;
    case DIARY_ENTRY_TYPES.LEVEL_UP:
      return `恭喜！你已从 Lv.${entry.data.fromLevel} 升级到 Lv.${entry.data.toLevel}，继续加油！`;
    case DIARY_ENTRY_TYPES.ACHIEVEMENT_UNLOCK:
      return `${entry.data.achievementIcon} ${entry.data.achievementDescription}`;
    case DIARY_ENTRY_TYPES.BEST_SIGN_IN_STREAK:
      return `创造了新的连续签到记录：${entry.data.streak} 天！坚持就是胜利！`;
    case DIARY_ENTRY_TYPES.BEST_DAILY_EXP:
      return `单日获得 ${entry.data.exp} 经验值，刷新了个人最高记录！`;
    default:
      return '记录了一个重要的成长时刻。';
  }
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function formatMonth(monthKey) {
  const [year, month] = monthKey.split('-');
  return `${year}年${Number(month)}月`;
}

function startEditingNote(entryId) {
  const entry = diaryEntries.value.find(e => e.id === entryId);
  if (entry) {
    noteText.value = entry.note || '';
    editingNoteId.value = entryId;
  }
}

function cancelEditingNote() {
  editingNoteId.value = null;
  noteText.value = '';
}

function saveNote(entryId) {
  emit('update-note', entryId, noteText.value.trim());
  cancelEditingNote();
}
</script>

<style scoped>
.diary-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.diary-stat {
  min-height: 70px;
  border: 1px solid #e0e7e2;
  border-radius: 8px;
  background: linear-gradient(135deg, #fbfcfb, #f4f8f5);
  padding: 12px;
  text-align: center;
}

.diary-stat strong {
  display: block;
  font-size: 22px;
  color: #2d6d63;
}

.diary-stat span {
  color: #6a7774;
  font-size: 12px;
}

.filter-bar {
  margin-bottom: 16px;
}

.filter-label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #43504d;
}

.filter-select {
  min-width: 140px;
  min-height: 38px;
  border: 1px solid #d5ddd8;
  border-radius: 8px;
  background: #fff;
  color: #172026;
  padding: 8px 12px;
  font: inherit;
  cursor: pointer;
  outline: none;
}

.filter-select:focus {
  border-color: #2d6d63;
  box-shadow: 0 0 0 3px rgba(45, 109, 99, 0.14);
}

.timeline {
  position: relative;
  padding-left: 32px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 14px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: linear-gradient(180deg, #2d6d63, #d99a2b);
  opacity: 0.3;
}

.timeline-item {
  position: relative;
  padding-bottom: 20px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-dot {
  position: absolute;
  left: -32px;
  top: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid #2d6d63;
  display: grid;
  place-items: center;
  z-index: 1;
}

.timeline-item.first-item .timeline-dot {
  border-color: #d99a2b;
  box-shadow: 0 0 0 4px rgba(217, 154, 43, 0.15);
}

.timeline-icon {
  font-size: 14px;
}

.timeline-content {
  border: 1px solid #e0e7e2;
  border-radius: 8px;
  background: #fff;
  padding: 14px 16px;
  transition: all 0.2s ease;
}

.timeline-content:hover {
  border-color: #2d6d63;
  box-shadow: 0 4px 12px rgba(45, 109, 99, 0.08);
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 6px;
}

.timeline-title {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
  color: #172026;
}

.timeline-date {
  font-size: 12px;
  color: #889591;
  white-space: nowrap;
}

.timeline-description {
  margin: 0 0 10px;
  color: #68767a;
  font-size: 13px;
  line-height: 1.55;
}

.note-section {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px dashed #e0e7e2;
}

.note-text {
  margin: 0 0 8px;
  color: #2d6d63;
  font-size: 13px;
  font-style: italic;
  line-height: 1.6;
}

.note-button {
  width: auto;
  min-height: 32px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 700;
  border: 1px dashed #cbd8d2;
  background: #f8faf8;
  color: #2d6259;
}

.note-edit {
  display: grid;
  gap: 8px;
}

.note-textarea {
  width: 100%;
  min-height: 60px;
  border: 1px solid #d5ddd8;
  border-radius: 8px;
  background: #fff;
  color: #172026;
  padding: 10px 12px;
  font: inherit;
  font-size: 13px;
  resize: vertical;
  outline: none;
}

.note-textarea:focus {
  border-color: #2d6d63;
  box-shadow: 0 0 0 3px rgba(45, 109, 99, 0.14);
}

.note-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.note-actions .primary-button,
.note-actions .ghost-button {
  min-height: 34px;
  padding: 6px 16px;
  font-size: 13px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 48px;
  margin: 0 0 12px;
}

.empty-state h3 {
  margin: 0 0 8px;
  font-size: 18px;
  color: #172026;
}

@media (max-width: 680px) {
  .diary-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .timeline-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
