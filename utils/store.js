// ============================================================
// 数据层：预约、座位状态、停用座位
// 默认本机缓存模式（CLOUD_ENV_ID 为空）：数据存在手机本地，开箱即用；
// 填上云环境 ID 后切到云数据库 bookings 集合，写预约走云函数 bookSeat
// （云函数内先查冲突再写入，避免两个人同时抢到同一座位）。
// ============================================================

const config = require('./config.js');
const core = require('./core.js');

const USER_KEY = 'lib_user_v1';
const BOOKINGS_KEY = 'lib_bookings_v1';
const DISABLED_KEY = 'lib_disabled_v1';

function cloudEnabled() {
  return !!config.CLOUD_ENV_ID && typeof wx !== 'undefined' && !!wx.cloud;
}

function db() {
  return wx.cloud.database();
}

// ---------- 用户 ----------

function getUser() {
  try {
    return wx.getStorageSync(USER_KEY) || null;
  } catch (e) {
    return null;
  }
}

function saveUser(user) {
  wx.setStorageSync(USER_KEY, user);
  const app = getApp();
  if (app) app.globalData.user = user;
}

function clearUser() {
  try { wx.removeStorageSync(USER_KEY); } catch (e) {}
  const app = getApp();
  if (app) app.globalData.user = null;
}

// ---------- 预约（本机模式） ----------

// 演示数据：首次打开时预占几个座位，让座位图看起来像真实使用状态。
// 都是“别人”的预约，不能从“我的预约”里取消；管理端可以一键清空。
function seedDemoBookings() {
  const dates = core.nextDates(config.BOOK_DAYS);
  const today = dates[0].date;
  const tomorrow = dates.length > 1 ? dates[1].date : today;
  const demo = [
    { seatId: '2F-A-S03', areaId: '2F-A', date: today, slotId: 'morning' },
    { seatId: '2F-A-S07', areaId: '2F-A', date: today, slotId: 'morning' },
    { seatId: '2F-A-S12', areaId: '2F-A', date: today, slotId: 'afternoon' },
    { seatId: '2F-B-S02', areaId: '2F-B', date: today, slotId: 'morning' },
    { seatId: '3F-C-S05', areaId: '3F-C', date: today, slotId: 'evening' },
    { seatId: '3F-C-S18', areaId: '3F-C', date: today, slotId: 'morning' },
    { seatId: '3F-D-S09', areaId: '3F-D', date: tomorrow, slotId: 'morning' },
    { seatId: '4F-E-S04', areaId: '4F-E', date: today, slotId: 'afternoon' }
  ];
  return demo.map(function (d, i) {
    return {
      _id: 'DEMO' + (i + 1),
      seatId: d.seatId,
      areaId: d.areaId,
      date: d.date,
      slotId: d.slotId,
      studentId: '202300000' + (i + 1),
      studentName: '演示同学' + (i + 1),
      status: 'active',
      createdAt: Date.now()
    };
  });
}

function getLocalBookings() {
  try {
    const list = wx.getStorageSync(BOOKINGS_KEY);
    if (list && list.length >= 0) return list;
  } catch (e) {}
  const seeded = seedDemoBookings();
  try { wx.setStorageSync(BOOKINGS_KEY, seeded); } catch (e) {}
  return seeded;
}

function saveLocalBookings(list) {
  wx.setStorageSync(BOOKINGS_KEY, list);
}

// ---------- 预约（统一接口，页面只调这些） ----------

// 某区域某天某时间段的座位状态
function getSeatMap(areaId, date, slotId) {
  const area = config.AREAS.find(function (a) { return a.id === areaId; });
  if (!area) return Promise.resolve([]);
  const seats = core.buildSeatList(area);
  const disabled = getDisabledSeats();

  if (!cloudEnabled()) {
    const bookings = getLocalBookings();
    seats.forEach(function (s) {
      const b = core.findConflict(bookings, s.id, date, slotId);
      const me = getUser();
      if (disabled.indexOf(s.id) !== -1) {
        s.status = 'disabled';
      } else if (b) {
        s.status = (me && b.studentId === me.studentId) ? 'mine' : 'occupied';
      } else {
        s.status = 'available';
      }
    });
    return Promise.resolve(seats);
  }

  return db().collection('bookings')
    .where({ areaId: areaId, date: date, slotId: slotId, status: 'active' })
    .get()
    .then(function (res) {
      const bookings = res.data || [];
      seats.forEach(function (s) {
        const b = core.findConflict(bookings, s.id, date, slotId);
        const me = getUser();
        if (disabled.indexOf(s.id) !== -1) {
          s.status = 'disabled';
        } else if (b) {
          s.status = (me && b.studentId === me.studentId) ? 'mine' : 'occupied';
        } else {
          s.status = 'available';
        }
      });
      return seats;
    });
}

// 创建预约：返回 { success, booking?, reason? }
function createBooking(info) {
  const me = getUser();
  if (!me) return Promise.resolve({ success: false, reason: '请先登录' });

  if (!cloudEnabled()) {
    const bookings = getLocalBookings();
    if (core.findConflict(bookings, info.seatId, info.date, info.slotId)) {
      return Promise.resolve({ success: false, reason: '该座位这个时间段已被预约' });
    }
    const booking = {
      _id: 'B' + Date.now(),
      seatId: info.seatId,
      seatLabel: info.seatLabel,
      areaId: info.areaId,
      areaName: info.areaName,
      date: info.date,
      slotId: info.slotId,
      slotLabel: info.slotLabel,
      studentId: me.studentId,
      studentName: me.studentName,
      status: 'active',
      createdAt: Date.now()
    };
    bookings.push(booking);
    saveLocalBookings(bookings);
    return Promise.resolve({ success: true, booking: booking });
  }

  return wx.cloud.callFunction({
    name: 'bookSeat',
    data: {
      seatId: info.seatId,
      seatLabel: info.seatLabel,
      areaId: info.areaId,
      areaName: info.areaName,
      date: info.date,
      slotId: info.slotId,
      slotLabel: info.slotLabel,
      studentId: me.studentId,
      studentName: me.studentName
    }
  }).then(function (res) {
    return res.result || { success: false, reason: '云函数无返回' };
  });
}

// 取消预约：本人或管理员可取消
function cancelBooking(id, isAdmin) {
  if (!cloudEnabled()) {
    const bookings = getLocalBookings();
    const me = getUser();
    for (let i = 0; i < bookings.length; i++) {
      if (bookings[i]._id === id) {
        if (!isAdmin && (!me || bookings[i].studentId !== me.studentId)) {
          return Promise.resolve({ success: false, reason: '只能取消自己的预约' });
        }
        bookings[i].status = 'cancelled';
        saveLocalBookings(bookings);
        return Promise.resolve({ success: true });
      }
    }
    return Promise.resolve({ success: false, reason: '找不到该预约' });
  }

  return db().collection('bookings').doc(id).update({
    data: { status: 'cancelled' }
  }).then(function () {
    return { success: true };
  });
}

// 我的预约（按创建时间倒序）
function getMyBookings() {
  const me = getUser();
  if (!me) return Promise.resolve([]);
  if (!cloudEnabled()) {
    const list = getLocalBookings().filter(function (b) {
      return b.studentId === me.studentId;
    });
    list.sort(function (a, b) { return b.createdAt - a.createdAt; });
    return Promise.resolve(list);
  }
  return db().collection('bookings')
    .where({ studentId: me.studentId })
    .orderBy('createdAt', 'desc')
    .get()
    .then(function (res) { return res.data || []; });
}

// 某天的全部预约（管理端用）
function getBookingsByDate(date) {
  if (!cloudEnabled()) {
    const list = getLocalBookings().filter(function (b) { return b.date === date; });
    list.sort(function (a, b) { return b.createdAt - a.createdAt; });
    return Promise.resolve(list);
  }
  return db().collection('bookings')
    .where({ date: date })
    .orderBy('createdAt', 'desc')
    .get()
    .then(function (res) { return res.data || []; });
}

// ---------- 停用座位（管理端：座位维护中） ----------

function getDisabledSeats() {
  try {
    return wx.getStorageSync(DISABLED_KEY) || [];
  } catch (e) {
    return [];
  }
}

function toggleDisabledSeat(seatId) {
  const list = getDisabledSeats();
  const i = list.indexOf(seatId);
  if (i === -1) list.push(seatId);
  else list.splice(i, 1);
  wx.setStorageSync(DISABLED_KEY, list);
  return list;
}

// ---------- 管理端：清空全部预约（含演示数据） ----------

function clearAllBookings() {
  if (!cloudEnabled()) {
    saveLocalBookings([]);
    return Promise.resolve({ success: true });
  }
  return db().collection('bookings').where({ status: 'active' }).get()
    .then(function (res) {
      const tasks = (res.data || []).map(function (b) {
        return db().collection('bookings').doc(b._id).update({ data: { status: 'cancelled' } });
      });
      return Promise.all(tasks);
    })
    .then(function () { return { success: true }; });
}

module.exports = {
  cloudEnabled: cloudEnabled,
  getUser: getUser,
  saveUser: saveUser,
  clearUser: clearUser,
  getSeatMap: getSeatMap,
  createBooking: createBooking,
  cancelBooking: cancelBooking,
  getMyBookings: getMyBookings,
  getBookingsByDate: getBookingsByDate,
  getDisabledSeats: getDisabledSeats,
  toggleDisabledSeat: toggleDisabledSeat,
  clearAllBookings: clearAllBookings
};
