# App — In "Giấy vận tải kiêm Biên bản giao nhận" (PDF) theo công việc của lệnh FCL

> Dùng được cho **cả lệnh FCL v2 và lệnh FCL cũ (legacy)**, cùng endpoint và cùng tham số.

> Trả lời `PROMPT_BE_FCL_SHIPPING_TASK_PRINT.md`. Mỗi công việc (`shippingTaskId`) trong lệnh in ra **1 phiếu**.
> Server dựng PDF từ mẫu HTML lưu trong DB (bảng `PrintForm`, Type 6). Khi đổi mẫu thì **không phải phát hành lại app**.
> Web in đúng mẫu này, dùng chung hàm điền dữ liệu, nên app và web ra cùng một định dạng.

---

## 1. Endpoint

`POST {apiUrl}/api/DispatchOrderFcl/PrintTransportPaperPdf`

Header: `Authorization: Bearer <JWT>`, `Content-Type: application/json`

```json
{
  "tokenKey": "<tokenKey như các API FCL khác>",
  "item": { "refNo": "FCL-VT261207/0029", "shippingTaskId": 51831 }
}
```

- `refNo`: số lệnh (lệnh v2: `refNo` của `GetByRefNoWithTO`; lệnh cũ: `refNo` của lệnh cũ).
- `shippingTaskId`: lấy từ `listDetailed[i].shippingTaskId` của lệnh đó (lệnh cũ cũng có `listDetailed`).
- Lệnh cũ có thể thiếu một số thông tin (CCCD/GPLX lái xe, người giao/nhận, hóa đơn nâng hạ). Các ô đó in ra để trống, không báo lỗi.
- Quyền giống `GetByRefNoWithTO`: chỉ cần đăng nhập và tokenKey hợp lệ, không yêu cầu quyền chức năng riêng.

## 2. Kết quả

| HTTP | Nội dung | App xử lý |
|---|---|---|
| **200** | Body là **file PDF** (`Content-Type: application/pdf`), tên file trong `Content-Disposition`, ví dụ `GiayVanTai_FCLVT2612070029_51831.pdf` | Lưu tạm rồi mở trình xem PDF / in / chia sẻ |
| 400 | JSON `{code:"400", message:"Thiếu số lệnh hoặc công việc"}` hoặc `{code:"500", message:"..."}` khi lỗi server (chưa có mẫu, server thiếu Chrome...) | Hiện `message` |
| 401 | JSON `{code:"401"}`: tokenKey hết hạn | Đăng nhập lại |
| 404 | JSON `{code:"404", message:"Công việc không thuộc lệnh"}` | Hiện `message` |

⚠ Đây là endpoint **duy nhất trả file thay cho envelope `{code,message,data}`** khi thành công. App cần đọc response dạng **bytes**: kiểm tra `Content-Type` là `application/pdf` thì xử lý như file, nếu không thì parse JSON lỗi.

Thời gian: khoảng 1–3 giây/phiếu, vì server mở Chrome headless để in. Nên hiện loading và không cho bấm liên tục.

## 3. Nội dung phiếu (để App biết dữ liệu lấy từ đâu)

- **Đầu trang**: logo, tên, MST, địa chỉ, ĐT của **chi nhánh của lệnh**. Kèm **dấu treo** nếu chi nhánh đã có ảnh dấu trên server (hiện chỉ có chi nhánh VT). Dấu có ở mọi trạng thái lệnh, in lại bao nhiêu lần cũng được.
- **Lái xe**: tên/SĐT lấy theo lệnh. CCCD và GPLX lấy từ hồ sơ nhân viên (HR). Lái xe thầu phụ thì để trống.
- **Mục 5**: T/g KH yêu cầu (xe có mặt tại nhà máy), T/g pick-up cont tại Cảng, T/g trả cont rỗng. Đúng 3 ô cùng tên trên form công việc.
- **Mục 6**: Thông tin xuất hóa đơn **nâng hạ**.
- **Mục 7, 8, ngày ký, chữ ký**: để trống, ghi tay khi giao hàng.

Muốn phiếu đổi nội dung, sửa dữ liệu trên lệnh/công việc rồi gọi lại endpoint. PDF không được lưu lại ở server.

## 4. Ghi chú cho BE (đã làm, để tham khảo)

- `DinkToPdf` có trong csproj nhưng **chưa đăng ký** và không có thư viện native, nên không dùng được. `Aspose.Words` chưa có license, nếu dùng thì PDF sẽ dính watermark. Vì vậy BE dùng **PuppeteerSharp + Chrome/Edge cài sẵn trên server**.
- Code: `Services/FclPrint/FclTransportPaperService.cs`, SP `SP_DispatchOrderFCL_GetForPrint`.
- Cấu hình: `FclPrint:SealFolder` (thư mục ảnh dấu `{BranchCode}.png`; để trống hoặc ghi đường dẫn tương đối thì tính từ thư mục chạy API, mặc định `<thư mục API>\PrintSeals`) và `FclPrint:ChromePath`. Nếu để trống ChromePath, BE tự tìm Chrome/Edge ở đường dẫn mặc định.
