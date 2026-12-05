// 云函数 initData：往云数据库写入演示预约（和本机模式的演示数据一致）
// 用一次即可；正式演示前在管理端点“清空全部预约”清掉。
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

function todayPlus(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

exports.main = async () => {
  const db = cloud.database();
  const today = todayPlus(0);
  const tomorrow = todayPlus(1);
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

  for (let i = 0; i < demo.length; i++) {
    const d = demo[i];
    await db.collection('bookings').add({
      data: {
        seatId: d.seatId,
        areaId: d.areaId,
        date: d.date,
        slotId: d.slotId,
        studentId: '202300000' + (i + 1),
        studentName: '演示同学' + (i + 1),
        status: 'active',
        createdAt: Date.now()
      }
    });
  }
  return { success: true, count: demo.length };
};
