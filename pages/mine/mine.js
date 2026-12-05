// 我的预约：列表 + 取消
const config = require('../../utils/config.js');
const core = require('../../utils/core.js');
const store = require('../../utils/store.js');

Page({
  data: {
    user: null,
    bookings: []
  },

  onShow: function () {
    const user = store.getUser();
    this.setData({ user: user });
    if (!user) {
      this.setData({ bookings: [] });
      return;
    }
    const that = this;
    store.getMyBookings().then(function (list) {
      list.forEach(function (b) {
        b.statusNow = core.bookingStatus(b, config.TIME_SLOTS);
        b.statusText = core.statusText(b.statusNow);
      });
      that.setData({ bookings: list });
    });
  },

  onGoBook: function () {
    wx.switchTab({ url: '/pages/index/index' });
  },

  onCancel: function (e) {
    const that = this;
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '取消预约',
      content: '确定取消这条预约吗？',
      success: function (res) {
        if (!res.confirm) return;
        store.cancelBooking(id, false).then(function (result) {
          if (!result.success) {
            wx.showToast({ title: result.reason || '取消失败', icon: 'none' });
            return;
          }
          wx.showToast({ title: '已取消' });
          that.onShow();
        });
      }
    });
  }
});
