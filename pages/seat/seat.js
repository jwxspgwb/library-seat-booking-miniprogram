// 选座页：座位图 + 确认预约
const config = require('../../utils/config.js');
const store = require('../../utils/store.js');

Page({
  data: {
    areaId: '',
    areaName: '',
    areaDesc: '',
    date: '',
    dateLabel: '',
    slotId: '',
    slotLabel: '',
    seats: [],
    selectedId: '',
    cols: 6
  },

  onLoad: function (options) {
    const area = config.AREAS.find(function (a) { return a.id === options.areaId; });
    const slot = config.TIME_SLOTS.find(function (s) { return s.id === options.slotId; });
    const dates = require('../../utils/core.js').nextDates(config.BOOK_DAYS);
    const dateObj = dates.find(function (d) { return d.date === options.date; });
    this.setData({
      areaId: options.areaId,
      areaName: area ? area.name : '',
      areaDesc: area ? area.desc : '',
      cols: area ? area.cols : 6,
      date: options.date,
      dateLabel: dateObj ? dateObj.label : options.date,
      slotId: options.slotId,
      slotLabel: slot ? (slot.label + ' ' + slot.time) : ''
    });
    this.loadSeats();
  },

  loadSeats: function () {
    const that = this;
    store.getSeatMap(this.data.areaId, this.data.date, this.data.slotId).then(function (seats) {
      that.setData({ seats: seats });
    });
  },

  onTapSeat: function (e) {
    const seat = e.currentTarget.dataset.seat;
    if (seat.status === 'occupied') {
      wx.showToast({ title: '该座位已被预约', icon: 'none' });
      return;
    }
    if (seat.status === 'disabled') {
      wx.showToast({ title: '该座位维护中', icon: 'none' });
      return;
    }
    if (seat.status === 'mine') {
      wx.showToast({ title: '你已预约该座位', icon: 'none' });
      return;
    }
    this.setData({ selectedId: this.data.selectedId === seat.id ? '' : seat.id });
  },

  onConfirm: function () {
    const that = this;
    if (!this.data.selectedId) {
      wx.showToast({ title: '请先选一个座位', icon: 'none' });
      return;
    }
    const seat = this.data.seats.find(function (s) { return s.id === that.data.selectedId; });
    wx.showModal({
      title: '确认预约',
      content: this.data.areaName + ' ' + seat.label + '\n' + this.data.dateLabel + ' ' + this.data.slotLabel,
      success: function (res) {
        if (!res.confirm) return;
        store.createBooking({
          seatId: seat.id,
          seatLabel: seat.label,
          areaId: that.data.areaId,
          areaName: that.data.areaName,
          date: that.data.date,
          slotId: that.data.slotId,
          slotLabel: that.data.slotLabel
        }).then(function (result) {
          if (!result.success) {
            wx.showToast({ title: result.reason || '预约失败', icon: 'none' });
            that.loadSeats();
            return;
          }
          wx.showModal({
            title: '预约成功',
            content: that.data.areaName + ' ' + seat.label + ' · ' + that.data.dateLabel + ' ' + that.data.slotLabel,
            showCancel: false,
            success: function () {
              wx.switchTab({ url: '/pages/mine/mine' });
            }
          });
        });
      }
    });
  }
});
