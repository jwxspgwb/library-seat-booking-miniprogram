// ============================================================
// 图书馆座位预约 - 集中配置
// 老师要求发来后，只改这一个文件就能调楼层、区域、座位数、时间段。
// ============================================================

const config = {
  // 云开发环境 ID：空字符串 = 本机缓存演示模式（不用配云，开箱即看）；
  // 填上云环境 ID 后自动切到云数据库 + 云函数（见 README 第 3 步）。
  CLOUD_ENV_ID: '',

  LIBRARY_NAME: '图书馆',

  // 可预约天数：今天 + 往后几天
  BOOK_DAYS: 3,

  // 管理员密码（演示用，正式用前请改掉）
  ADMIN_PASSWORD: '123456',

  // 楼层
  FLOORS: [
    { id: '2F', name: '二楼', desc: '自习区' },
    { id: '3F', name: '三楼', desc: '阅览区' },
    { id: '4F', name: '四楼', desc: '研讨区' }
  ],

  // 区域：rows x cols 生成座位，座位号从 01 开始，如 A01、A02……
  AREAS: [
    { id: '2F-A', floorId: '2F', name: 'A区', desc: '靠窗自习 · 有插座', rows: 4, cols: 6, prefix: 'A' },
    { id: '2F-B', floorId: '2F', name: 'B区', desc: '安静自习', rows: 4, cols: 5, prefix: 'B' },
    { id: '3F-C', floorId: '3F', name: 'C区', desc: '阅览区 · 靠窗', rows: 5, cols: 6, prefix: 'C' },
    { id: '3F-D', floorId: '3F', name: 'D区', desc: '阅览区', rows: 4, cols: 6, prefix: 'D' },
    { id: '4F-E', floorId: '4F', name: 'E区', desc: '研讨间 · 可小组讨论', rows: 3, cols: 4, prefix: 'E' }
  ],

  // 时间段（开始/结束用 24 小时制，用于判断预约是否已过期）
  TIME_SLOTS: [
    { id: 'morning', label: '上午', time: '08:00-12:00', start: '08:00', end: '12:00' },
    { id: 'afternoon', label: '下午', time: '13:00-17:00', start: '13:00', end: '17:00' },
    { id: 'evening', label: '晚上', time: '18:00-22:00', start: '18:00', end: '22:00' }
  ]
};

module.exports = config;
