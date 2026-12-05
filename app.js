// 图书馆座位预约小程序入口
// 云开发说明：utils/config.js 里 CLOUD_ENV_ID 为空时用本机缓存演示模式，
// 填上云环境 ID 后自动切到云数据库（见 README 第 3 步）。
const config = require('./utils/config.js');

App({
  onLaunch: function () {
    if (config.CLOUD_ENV_ID && typeof wx.cloud !== 'undefined') {
      wx.cloud.init({
        env: config.CLOUD_ENV_ID,
        traceUser: true
      });
    }
    // 恢复登录身份（学号 + 姓名，本机保存）
    try {
      const user = wx.getStorageSync('lib_user_v1');
      if (user) {
        this.globalData.user = user;
      }
    } catch (e) {
      // 首次打开无缓存，正常
    }
  },
  globalData: {
    user: null
  }
});
