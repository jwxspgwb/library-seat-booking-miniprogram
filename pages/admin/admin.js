// 管理端：密码进入；看某天预约、占座统计、取消任意预约、停用/启用座位
const config = require('../../utils/config.js');
const core = require('../../utils/core.js');
const store = require('../../utils/store.js');

Page({
  data: {
    unlocked: false,
    passwordInput: '',
    dates: [],
    dateIndex: 0,
    bookings: [],
    stats: [],
    areas: config.AREAS,
    areaIndex: 0,
    seats: [],
    disabledSeats: []
  },

  onLoad: function () {
    this.setData({ dates: core.nextDates(config.BOOK_DAYS) });
  },

  onShow: function () {
    if (this.data.unlocked) this.refresh();
  },

  onPasswordInput: function (e) {
    this.setData({ passwordInput: e.detail.value });
  },

  onUnlock: function () {
    if (this.data.passwordInput === config.ADMIN_PASSWORD) {
      this.setData({ unlocked: true });
      this.refresh();
    } else {
      wx.showToast({ title: '密码不正确', icon: 'none' });
    }
  },

  onDateChange: function (e) {
    this.setData({ dateIndex: Number(e.detail.value) });
    this.refresh();
  },

  onAreaChange: function (e) {
    this.setData({ areaIndex: Number(e.detail.value) });
    this.refreshSeats();
  },

  refresh: function () {
    const that = this;
    const date = this.data.dates[this.data.dateIndex].date;
    store.getBookingsByDate(date).then(function (list) {
      const active = list.filter(function (b) { return b.status === 'active'; });
      const stats = config.AREAS.map(function (area) {
        const total = core.buildSeatList(area).length;
        const used = active.filter(function (b) { return b.areaId === area.id; }).length;
        return { areaName: area.name, used: used, total: total };
      });
      that.setData({ bookings: list, stats: stats });
    });
    this.refreshSeats();
  },

  refreshSeats: function () {
    const that = this;
    const area = this.data.areas[this.data.areaIndex];
    const date = this.data.dates[this.data.dateIndex].date;
    store.getSeatMap(area.id, date, config.TIME_SLOTS[0].id).then(function () {
      // 座位是否停用与时间段无关，这里直接取停用列表
      const seats = core.buildSeatList(area);
      const disabled = store.getDisabledSeats();
      seats.forEach(function (s) {
        s.disabled = disabled.indexOf(s.id) !== -1;
      });
      that.setData({ seats: seats, disabledSeats: disabled });
    });
  },

  onToggleSeat: function (e) {
    const seatId = e.currentTarget.dataset.id;
    store.toggleDisabledSeat(seatId);
    this.refreshSeats();
    wx.showToast({ title: '已更新', icon: 'none' });
  },

  onCancelBooking: function (e) {
    const that = this;
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '取消该预约',
      content: '管理员取消后，该座位恢复可选。',
      success: function (res) {
        if (!res.confirm) return;
        store.cancelBooking(id, true).then(function () {
          wx.showToast({ title: '已取消' });
          that.refresh();
        });
      }
    });
  },

  onClearAll: function () {
    const that = this;
    wx.showModal({
      title: '清空全部预约',
      content: '会取消所有有效预约（含演示数据），确定吗？',
      success: function (res) {
        if (!res.confirm) return;
        store.clearAllBookings().then(function () {
          wx.showToast({ title: '已清空' });
          that.refresh();
        });
      }
    });
  }
});
