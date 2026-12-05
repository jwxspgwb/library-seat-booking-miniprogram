// ============================================================
// 纯逻辑函数（不依赖 wx，可在电脑上用 node 直接测试）
// ============================================================

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function pad(n) {
  return String(n).padStart(2, '0');
}

// yyyy-mm-dd（本地时间）
function formatDate(d) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

// 从今天起连续 count 天：[{ date: '2026-11-22', label: '11-22 周日' }]
function nextDates(count, base) {
  const start = base ? new Date(base) : new Date();
  start.setHours(0, 0, 0, 0);
  const out = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    out.push({
      date: formatDate(d),
      label: pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + WEEKDAYS[d.getDay()]
    });
  }
  return out;
}

// 按区域配置生成座位：[{ id: '2F-A-S01', label: 'A01', row, col }]
function buildSeatList(area) {
  const seats = [];
  const total = area.rows * area.cols;
  for (let i = 1; i <= total; i++) {
    seats.push({
      id: area.id + '-S' + pad(i),
      label: area.prefix + pad(i),
      row: Math.ceil(i / area.cols),
      col: ((i - 1) % area.cols) + 1
    });
  }
  return seats;
}

// 同一座位、同一天、同一时间段的有效预约（status 为 active）
function findConflict(bookings, seatId, date, slotId) {
  if (!bookings) return null;
  for (let i = 0; i < bookings.length; i++) {
    const b = bookings[i];
    if (b.status === 'active' && b.seatId === seatId && b.date === date && b.slotId === slotId) {
      return b;
    }
  }
  return null;
}

// 预约状态：cancelled 已取消 / done 已过期 / active 有效
// now 可注入，方便测试；不传则用当前时间
function bookingStatus(booking, slots, now) {
  if (booking.status === 'cancelled') return 'cancelled';
  const t = now || new Date();
  let end = null;
  for (let i = 0; i < slots.length; i++) {
    if (slots[i].id === booking.slotId) {
      end = slots[i].end;
      break;
    }
  }
  if (!end) return 'active';
  const endTime = new Date(booking.date + 'T' + end + ':00');
  return t > endTime ? 'done' : 'active';
}

function statusText(status) {
  if (status === 'active') return '已预约';
  if (status === 'done') return '已完成';
  return '已取消';
}

module.exports = {
  pad: pad,
  formatDate: formatDate,
  nextDates: nextDates,
  buildSeatList: buildSeatList,
  findConflict: findConflict,
  bookingStatus: bookingStatus,
  statusText: statusText
};
