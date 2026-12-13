const VIETNAM_OFFSET_HOURS: number = 7;
const MILLIS_PER_HOUR: number = 60 * 60 * 1000;
const MILLIS_PER_DAY: number = 24 * MILLIS_PER_HOUR;

/**
 * Tính ngày làm việc tại Việt Nam (UTC+7) độc lập múi giờ của máy chủ.
 * @param now Thời điểm xem bảng xếp hạng.
 * @returns Khoảng từ 0 giờ địa phương đến trước 0 giờ ngày kế tiếp.
 * @throws Không phát sinh ngoại lệ với thời điểm hợp lệ.
 */
export function getReportDay(now: Date): { startDate: Date; endDate: Date } {
  const offset: number = VIETNAM_OFFSET_HOURS * MILLIS_PER_HOUR;
  const start: number = Math.floor((now.getTime() + offset) / MILLIS_PER_DAY) * MILLIS_PER_DAY - offset;
  return { startDate: new Date(start), endDate: new Date(start + MILLIS_PER_DAY) };
}
