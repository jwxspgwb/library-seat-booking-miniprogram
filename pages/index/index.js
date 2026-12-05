// 首页：登录 + 选楼层/区域/日期/时间段
const config = require('../../utils/config.js');
const core = require('../../utils/core.js');
const store = require('../../utils/store.js');

Page({
  data: {
    user: null,
    studentIdInput: '',
    nameInput: '',
    floors: config.FLOORS,
    floorIndex: 0,
    areas: [],
    areaIndex: 0,
    dates: [],
    dateIndex: 0,
    slots: config.TIME_SLOTS,
    slotIndex: 0
  },

  onLoad: function () {
    this.setData({
      dates: core.nextDates(config.BOOK_DAYS),
      areas: config.AREAS.filter(function (a) { return a.floorId === config.FLOORS[0].id; })
    });
  },

  onShow: function () {
    this.setData({ user: store.getUser() });
  },

  // 登录：学号 + 姓名，本机保存（演示用，未接学校统一身份认证）
  onStudentIdInput: function (e) {
    this.setData({ studentIdInput: e.detail.value });
  },

  onNameInput: function (e) {
    this.setData({ nameInput: e.detail.value });
  },

  onLogin: function () {
    const studentId = (this.data.studentIdInput || '').trim();
    const name = (this.data.nameInput || '').trim();
    if (!studentId || !name) {
      wx.showToast({ title: '请填写学号和姓名', icon: 'none' });
      return;
    }
    store.saveUser({ studentId: studentId, studentName: name });
    this.setData({ user: { studentId: studentId, studentName: name } });
    wx.showToast({ title: '登录成功' });
  },

  onLogout: function () {
    store.clearUser();
    this.setData({ user: null, studentIdInput: '', nameInput: '' });
  },

  onFloorChange: function (e) {
    const floorIndex = Number(e.detail.value);
    const floorId = this.data.floors[floorIndex].id;
    this.setData({
      floorIndex: floorIndex,
      areas: config.AREAS.filter(function (a) { return a.floorId === floorId; }),
      areaIndex: 0
    });
  },

  onAreaChange: function (e) {
    this.setData({ areaIndex: Number(e.detail.value) });
  },

  onDateChange: function (e) {
    this.setData({ dateIndex: Number(e.detail.value) });
  },

  onSlotChange: function (e) {
    this.setData({ slotIndex: Number(e.detail.value) });
  },

  onGoSeat: function () {
    if (!this.data.user) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    const area = this.data.areas[this.data.areaIndex];
    const date = this.data.dates[this.data.dateIndex];
    const slot = this.data.slots[this.data.slotIndex];
    wx.navigateTo({
      url: '/pages/seat/seat?areaId=' + area.id + '&date=' + date.date + '&slotId=' + slot.id
    });
  }
});
