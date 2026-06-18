export const MAX_LEVEL = 50;
export const LEVEL_STEP_EXP = 120;

export const dailyTasks = [
  {
    id: 'post_update',
    title: '发布 1 条动态',
    description: '分享今天的社区见闻或个人进展。',
    exp: 40,
    goal: 1,
    actionText: '记录发布',
  },
  {
    id: 'like_content',
    title: '给 3 个内容点赞',
    description: '为有价值的内容投出你的支持。',
    exp: 35,
    goal: 3,
    actionText: '点赞一次',
  },
  {
    id: 'finish_review',
    title: '完成 1 次评价',
    description: '为活动、服务或内容留下真实反馈。',
    exp: 45,
    goal: 1,
    actionText: '完成评价',
  },
  {
    id: 'help_neighbor',
    title: '回应 1 个求助',
    description: '在社区里提供一次可执行的帮助。',
    exp: 50,
    goal: 1,
    actionText: '回应求助',
  },
];

export const achievements = [
  { id: 'rookie', name: '初出茅庐', icon: '🌱', level: 1, description: '注册并开始社区成长。' },
  { id: 'spark', name: '活力新星', icon: '✨', level: 3, description: '达到 3 级，完成第一阶段成长。' },
  { id: 'helper', name: '热心达人', icon: '🤝', level: 6, description: '达到 6 级，持续参与社区互动。' },
  { id: 'reviewer', name: '慧眼评审', icon: '📝', level: 9, description: '达到 9 级，拥有稳定反馈能力。' },
  { id: 'guide', name: '社区向导', icon: '🧭', level: 12, description: '达到 12 级，熟悉社区协作节奏。' },
  { id: 'insight', name: '百事通', icon: '📚', level: 15, description: '达到 15 级，积累丰富社区知识。' },
  { id: 'streaker', name: '签到先锋', icon: '🔥', level: 18, description: '达到 18 级，保持稳定活跃。' },
  { id: 'builder', name: '共建能手', icon: '🧩', level: 21, description: '达到 21 级，为社区共建贡献力量。' },
  { id: 'mentor', name: '成长导师', icon: '🎓', level: 24, description: '达到 24 级，带动更多成员成长。' },
  { id: 'star', name: '社区之星', icon: '⭐', level: 27, description: '达到 27 级，成为社区活跃代表。' },
  { id: 'legend', name: '荣耀居民', icon: '🏆', level: 30, description: '达到 30 级，获得高阶荣誉徽章。' },
  { id: 'evergreen', name: '长青伙伴', icon: '🌿', level: 33, description: '达到 33 级，长期稳定贡献。' },
  { id: 'cohesion', name: '凝聚核心', icon: '🛡️', level: 36, description: '达到 36 级，持续带动社区协作。' },
  { id: 'beacon', name: '活跃灯塔', icon: '🔆', level: 39, description: '达到 39 级，成为高活跃成员代表。' },
  { id: 'architect', name: '共创架构师', icon: '🏗️', level: 42, description: '达到 42 级，推动社区规则与活动共创。' },
  { id: 'master', name: '社区典范', icon: '💎', level: 45, description: '达到 45 级，解锁顶级成长徽章。' },
  { id: 'summit', name: '巅峰伙伴', icon: '🏅', level: 48, description: '达到 48 级，接近满级荣誉。' },
];
