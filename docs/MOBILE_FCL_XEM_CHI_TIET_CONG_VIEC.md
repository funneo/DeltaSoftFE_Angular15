# App Mobile: xem chi tiết công việc và file đính kèm trong lệnh FCL

Ngày: 06/12/2026. Áp dụng cho: màn chi tiết lệnh vận chuyển FCL (lệnh mới) trên app lái xe.

## 1. Yêu cầu

Trong màn chi tiết một lệnh, mỗi công việc (shipping task) của lệnh có nút **"Xem công việc"**. Bấm vào thì mở màn chỉ xem, gồm:

1. **Thông tin công việc**: các trường như trên web (bảng ở mục 3).
2. **File đính kèm của công việc**: danh sách file. Bấm vào file thì mở hoặc tải về (ảnh và PDF xem trong app, file khác tải về).

Lái xe chỉ được xem, không sửa và không xóa.

## 2. Không cần API mới

| Dữ liệu | Lấy từ đâu |
|---|---|
| Thông tin công việc | Đã có trong API chi tiết lệnh app đang gọi |
| File đính kèm | API `Attachfiles/Get` có sẵn |

> **Lưu ý:** không gọi `api/ShippingTask/GetById`. API này yêu cầu quyền `WORKFLOW_VIEW`, mà role lái xe (LX) không có, nên sẽ bị từ chối (403).

### 2.1 Thông tin công việc: lấy từ chi tiết lệnh

`POST {apiUrl}/api/DispatchOrderFCL/GetByRefNoWithTO`. Đây là API app đang dùng để mở lệnh.

```json
{ "tokenKey": "<tokenKey>", "item": { "refNo": "FCL-SG261203/0011" } }
```

Trong `data.listDetailed[]`, mỗi phần tử là một công việc của lệnh:

```json
{
  "id": 123,
  "refNo": "FCL-SG261203/0011",
  "shippingTaskId": 51851,
  "shippingTaskItem": { "id": 51851, "jobId": "...", "customerName": "...", "...": "..." }
}
```

`shippingTaskItem` đã đầy đủ thông tin công việc, giống hệt dữ liệu màn web dùng. App chỉ cần hiển thị, không gọi thêm API nào.

### 2.2 File đính kèm: `Attachfiles/Get`

`POST {apiUrl}/api/Attachfiles/Get`

```json
{
  "tokenKey": "<tokenKey>",
  "item": { "frmName": "SHIPPINGTASK", "functionName": "SHIPPINGTASK", "refNo": "51851" }
}
```

- `refNo` = **Id công việc dạng chuỗi** (`shippingTaskItem.id`), không phải số lệnh.
- **Có file thì `code = "201"`** (không phải "200", đây là đặc thù sẵn có của API này), và `data` là mảng file.
- **Không có file thì `code = "204"`.** Khi đó hiện "Chưa có file đính kèm".
- `code = "401"`: token hết hạn, đưa người dùng về màn đăng nhập.

Mỗi file:

| Trường | Ý nghĩa |
|---|---|
| `id` | Id file |
| `title` | Tiêu đề (có thể rỗng) |
| `fileName` | Tên file gốc, dùng để hiển thị và đặt tên khi tải |
| `pathFile` | Đường dẫn tương đối, dạng `~/UploadFiles/xxxx.pdf` |
| `size` | Dung lượng (byte) |
| `createdDate` | Ngày tải lên |

**Cách tạo URL mở file:** `{apiUrl}` + `pathFile` sau khi bỏ ký tự `~` ở đầu.

Ví dụ: `~/UploadFiles/YvEh...OdD.pdf` thành `{apiUrl}/UploadFiles/YvEh...OdD.pdf`.

Web đang làm đúng như vậy. File `.txt` thực chất là email `.msg` đổi đuôi, app chỉ cần tải về theo `fileName`.

## 3. Các trường hiển thị (giống màn web)

Nguồn: `listDetailed[i].shippingTaskItem`. Trường rỗng thì hiện "—".

| Nhãn | Trường | Ghi chú |
|---|---|---|
| Khách hàng | `customerCode` – `customerName` | |
| JobId | `jobId` | Web in đậm màu đỏ |
| Loại hình | `shipmentType` | Mã loại hình: 1174 = Xuất (Export). Nếu cần tên loại hình thì lấy từ danh mục loại hình app đang có |
| Nơi nhận hàng | `pickupLocation` | |
| Nơi giao hàng | `deliveryLocation` | |
| T/g KH yêu cầu | `pickupTime` | |
| T/g trả cont rỗng | `detentionTime` | **Chỉ hiện khi KHÔNG phải hàng xuất** (`shipmentType != 1174`) |
| T/g Cut-off | `cutOffTime` | **Chỉ hiện khi là hàng xuất** (`shipmentType == 1174`) |
| T/g pick-up cont tại Cảng | `demurageTime` | |
| Mã tham chiếu | `referCode` | |
| Booking | `billBooking` | |
| Lượng hàng | `weight` | |
| Ops làm lệnh | `operatorName` | Nếu có `operatorTel` thì cho bấm để gọi |
| Size kiện hàng | `dimension` | |
| Số Cont | `containerNumber` | |
| Số chì | `sealNumber` | |
| Loại Container | `contType` | |
| Loại lệnh nâng | `typeOfLiftingOrderName` | |
| Loại lệnh hạ | `typeOfLiftOffOrderName` | |
| Hãng tàu | `shipBandName` | |
| Kho CFS | `cfsWarehouseName` | |
| Cảng/bãi nâng | `portOfLiftingName` | |
| Cảng/bãi hạ | `portOfLiftOffName` | |
| Người giao hàng/SĐT | `deliveryInformaiton` | Tên trường viết sai chính tả sẵn trong hệ thống (`Informaiton`), giữ nguyên |
| Người nhận hàng/SĐT | `receiverInformation` | |
| T/t xuất HĐ nâng hạ Cont | `informationOnContainerLiffInvoice` | |
| Ghi chú | `note` | |

> **Lưu ý tên trường:** JSON trả về dạng camelCase. Một số tên trường bị viết sai chính tả sẵn trong hệ thống (`demurageTime`, `shipBandName`, `deliveryInformaiton`, `informationOnContainerLiffInvoice`). App dùng đúng các tên này, không sửa lại.

## 4. Gợi ý giao diện

- **Danh sách công việc trong lệnh:** mỗi dòng có nút "Xem công việc".
- **Màn xem công việc:** chia 2 tab "Thông tin" và "File đính kèm (n)". Có thể gọi `Attachfiles/Get` ngay khi mở màn để hiện số file trên tab.
- **Thời điểm gọi file:** chỉ gọi `Attachfiles/Get` khi mở màn xem công việc, không gọi cho tất cả công việc lúc mở lệnh.

## 5. Kiểm thử

1. Đăng nhập bằng tài khoản lái xe (role LX), mở một lệnh FCL có từ 2 công việc trở lên. Mỗi công việc phải hiện đúng thông tin, đối chiếu với màn web: Lệnh FCL, nút xem công việc.
2. **Công việc có file đính kèm:** chọn công việc có file, ví dụ Id `51851`. Danh sách phải hiện đủ file, mở được PDF và ảnh.
3. **Công việc không có file:** phải hiện "Chưa có file đính kèm", không báo lỗi.
4. **Hàng xuất:** hiện "T/g Cut-off" và ẩn "T/g trả cont rỗng". Hàng khác thì ngược lại.
5. **Token hết hạn:** khi API trả `401`, app quay về màn đăng nhập.
