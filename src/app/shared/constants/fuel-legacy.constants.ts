// Golive dGas3: từ mốc này dầu cấp qua dGas3 -> phiếu dầu kiểu cũ (tạm ứng / cấp dầu chung /
// cấp dầu theo lệnh - tổng kết dầu / IGAS / mua dầu ngoài / chốt dầu) CHỈ XEM: ẩn mọi nút tạo/sửa/duyệt/hủy/xóa.
// FE chỉ là phụ (theo đồng hồ máy người dùng); BE chặn thật bằng [FuelLegacyReadOnly] theo AppSettings:Dgas3GoliveLocal.
// Đổi mốc golive: sửa cả appsettings server (BE) lẫn hằng số dưới đây rồi build lại FE.
export const FUEL_LEGACY_GOLIVE = new Date('2026-12-12T13:00:00+07:00');

// Gọi mỗi lần render (getter ở component) -> trang mở từ trước 13:00 vẫn tự ẩn nút khi qua mốc.
export function isFuelLegacyReadOnly(): boolean {
  return Date.now() >= FUEL_LEGACY_GOLIVE.getTime();
}
