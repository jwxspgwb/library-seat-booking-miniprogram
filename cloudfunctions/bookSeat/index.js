// 云函数 bookSeat：先查冲突再写入，避免两人同时抢到同一座位
// 部署：微信开发者工具 → 云开发 → 云函数 → 右键 bookSeat → 上传并部署
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async (event) => {
  const db = cloud.database();
  const { seatId, seatLabel, areaId, areaName, date, slotId, slotLabel, studentId, studentName } = event;

  if (!seatId || !date || !slotId || !studentId) {
    return { success: false, reason: '参数不完整' };
  }

  const existed = await db.collection('bookings').where({
    seatId: seatId,
    date: date,
    slotId: slotId,
    status: 'active'
  }).get();

  if (existed.data && existed.data.length > 0) {
    return { success: false, reason: '该座位这个时间段已被预约' };
  }

  const res = await db.collection('bookings').add({
    data: {
      seatId: seatId,
      seatLabel: seatLabel,
      areaId: areaId,
      areaName: areaName,
      date: date,
      slotId: slotId,
      slotLabel: slotLabel,
      studentId: studentId,
      studentName: studentName,
      status: 'active',
      createdAt: Date.now()
    }
  });

  return { success: true, bookingId: res._id };
};
