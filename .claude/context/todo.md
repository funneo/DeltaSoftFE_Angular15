# Pending / In-Progress Work

## ▶ 2026-12-12 — Phiếu dầu cũ chỉ xem từ golive dGas3 — ✅ COMMIT NewAPI `ac531d7` + FE `f5fe100` + `bfeb4ad` (ẩn theo giờ) + `1302fb1` (menu cấp 3), chờ publish; chi tiết done.md
1. ⬜ Tắt API → publish BE (`ac531d7`, đi cùng `662996b`); `ng build` FE → deploy (đi cùng menu 3 cấp). Không SQL. FE ẩn nút ngay khi deploy; BE chặn từ mốc `Dgas3GoliveLocal` (thiếu khóa trên server = không chặn).
2. ⬜ Test sau 13:00: tạo/sửa phiếu dầu (Tạm ứng, Cấp dầu chung, Tổng kết, Mua dầu ngoài, Chốt dầu) → báo "phiếu dầu cũ chỉ được xem"; Xem/In/Export vẫn chạy.

## ▶ 2026-12-11 — Menu "Kết nối đối tác" thêm cấp 2 Maersk/Innvie + dGas3 bỏ tự start lại — ✅ COMMIT NewAPI `662996b` + FE (menu 3 cấp), chờ chạy SQL + deploy
1. ✅ (đã chạy sáng 12/12, verify DB: F047/F051/F053 dưới PARTNER_INNVIE, F052 dưới PARTNER_MAERSK — FE cũ chưa hiện cấp 3 ⇒ deploy FE sớm) Chạy `NewAPI/migrations/Migration_Menu_PartnerConnect_InnvieMaersk_20261211.sql` (nhóm PARTNER_MAERSK ⊃ F052; PARTNER_INNVIE ⊃ F051, F047) — chạy CÙNG lúc deploy FE (FE cũ chỉ hiện 2 cấp ⇒ 3 màn tạm mất khỏi menu). Người dùng đăng nhập lại.
2. ⬜ `ng build` FE (left.component hiện cấp 3).
3. ⬜ Publish BE NewAPI `662996b` (dGas3: lệnh nhận trước golive chỉ gửi complete, bỏ tự start lại khi 404) — tối 11/12, trước golive 13:00 12/12.
4. 🟡 Innvie: HĐ mua dầu ngoài → phiếu chi (F053). Anh chốt: bảng riêng; SettlementType 1 lái xe trả tiền túi → chi NV, 2 chuyển khoản → chi NCC; 1 HĐ = 1 phiếu (chưa gom). Đã soạn `NewAPI/migrations/Migration_FuelCashInvoice_Innvie_20261211.sql` (Tbl_FuelCashInvoice + 4 SP + ALTER SP_Accounts_Create thêm @FuelCashInvoiceId/loại 9 + F053) — ✅ anh ĐÃ CHẠY sáng 12/12 (verify: bảng + 4 SP + SP_Accounts_Create @FuelCashInvoiceId = NULL, F053 Url `/main/accounting/fuel-cash-invoice`). ⬜ CÒN: BE `Api/Garages/FuelCashInvoiceUpsert|Cancel` + màn F053 + tài liệu API gửi Innvie.

## ▶ 2026-12-09 — BE chỉ gọi SP + dGas3 complete mã trong body — ✅ COMMIT NewAPI `701c29b` `127125f` `0d9b102` + FE `d73a2d8`; chi tiết done.md
1. ✅ (10/12 anh xác nhận đã chạy + publish BE/FE) Chạy **bản mới nhất** `Migration_BE_InlineSqlToSP_20261209.sql` (15 SP, có IsClosed) + `Migration_FuelDgas3_GetForResend_20261209.sql` (login delta.erp) **TRƯỚC** → tắt API → publish BE (gồm cả bản 08/12) + `ng build` FE. **Làm vào buổi TỐI trước 12/12** (ban ngày không được tắt hệ thống).
2. ⬜ Cùng lúc deploy tối đó, server `appsettings.json` thêm 3 khóa: `"Dgas3GoliveLocal": "2026-12-12 13:00"`, `"Dgas3ProdBaseUrl": "https://api-delta.innvie.vn"`, `"Dgas3ProdApiKey": "<key prod>"`. Giữ nguyên `Dgas3BaseUrl`/`Dgas3ApiKey` = DEV. **Đúng 13:00 12/12 BE tự chuyển sang PROD, không sửa config, không restart.** Kiểm tra ở F047: dòng "Đang gửi: PROD".
3. ⬜ Test: chốt 1 lệnh có `/` trong RefNo → `completed`; in giấy vận tải FCL cũ có khung xác nhận; màn F047 (menu Theo dõi tích hợp dGas3) lọc + Gửi lại (sau golive).
3b. ✅ (09/12) Gửi lại dòng lỗi start/complete + màn F047 — anh chốt chỉ dòng lỗi sau golive, dữ liệu trước bỏ hết. Xóa hẳn API cũ transport-order-completions.
3d. ✅ (đã chạy) (10/12) Chạy `NewAPI/migrations/Fix_FCL_GiayVanTai_NhanBaoGiaHopDong_20261210.sql` — giấy vận tải in nhãn chung "Báo giá/Hợp đồng:" (giá trị vẫn ưu tiên HĐ, không có thì báo giá). Chỉ sửa mẫu PrintForm Type 6, không cần deploy.
3e. ✅ (đã chạy) (10/12) Chạy `NewAPI/migrations/Fix_FuelDgas3Outbound_Search_CteBase_20261210.sql` — F047 báo 500 "Invalid object name 'Base'": SP Search (15/09) dùng CTE cho 2 câu lệnh → chưa từng chạy được (cả endpoint Innvie `Garages/transport-order-completions/search`). ALTER sang #Base, không cần deploy.
3c. ❓ Endpoint nhận vào `Garages/transport-order-completions/search` (Innvie tra cứu mình) — giữ hay xóa.
4. ⏸ (để sau) ⬜ Hạ quyền `delta.erp` về EXECUTE-only (GRANT EXECUTE ON SCHEMA::dbo thì 15 SP mới tự có quyền). VisBot còn ~17 SQL inline — chuyển khi làm tiếp.

## ▶ 2026-12-08 (2) — dGas3 gửi nguyên RefNo + Phiếu bổ sung chi phí bỏ dầu — ✅ COMMIT NewAPI + FE; chi tiết done.md
1. ✅ (đã publish) Tắt API → publish BE; `ng build` FE → deploy.
2. ✅ (09/12 Innvie đổi complete sang mã trong body, BE đã sửa) Báo Innvie: complete không giải mã `%2F` trong mã lệnh (ví dụ `TEST-DELTA-20261208/01` trên dev: start 200 created, complete 404 TransportOrderNotFound). Bỏ qua chuyến test treo inProgress.
3. ⬜ Báo Innvie khai báo 5 xe/lái xe (NV01217/1218/1219/1223/1228); sửa biển `29C- 361.29` trong danh mục xe.
4. ⬜ Sau khi Innvie sửa: làm cách gửi lại theo luồng start/complete cho 812 dòng lỗi complete + ~1.700 dòng 401 (28/11–05/12) — BE-only.
5. ❓ Có chặn thêm CP02126 (949, Chi phí dầu DO) ở phiếu bổ sung chi phí không.

## ▶ 2026-12-08 — Giấy vận tải: xác nhận lái xe + logo giữa + báo giá — ✅ SQL ĐÃ CHẠY, ✅ COMMIT NewAPI; chi tiết done.md
1. ✅ (đã publish) **Publish BE NGAY** (tắt API → publish): mẫu DB đã có `{XacNhanLaiXe}`/`{NgayKyVanTai}`/`{NhanHopDong}` — BE cũ in ra nguyên chữ.
2. ⬜ Test: lệnh v2 lái xe đã nhận → có khung; chưa nhận → trống; lệnh cũ → trống nhưng có ngày; lô hàng chỉ có báo giá → "Báo giá số"; mục 6 viết hoa; PDF App.
3. ⬜ Chốt dầu: lưu lại phiếu xe 15H-056.29 kỳ 01–30/11 (lỗi truncate đã fix bằng SQL).

## ▶ 2026-12-07 — HR CCCD/GPLX + Giấy vận tải kiêm BBGH — ✅ COMMIT NewAPI + FE, ✅ SQL ĐÃ CHẠY, chi tiết done.md
1. ✅ SQL HR + BBGH đã chạy (tối 07/12 thấy SP_DispatchOrderFCL_GetForPrint + PrintForm Type 6 trên DB). Dấu treo giờ in MỌI trạng thái lệnh; localhost đã test thấy phiếu (cần restart API để nhận fix dấu).
2. ⬜ Server API: chép `VT.png` vào thư mục dấu + thêm `"FclPrint": { "SealFolder": "...", "ChromePath": "" }` vào appsettings.json; kiểm tra có Chrome/Edge (khác đường dẫn mặc định thì điền ChromePath).
3. ✅ (đã publish) Tắt API → publish BE (thêm PuppeteerSharp + `Templates/Print`); `ng build` FE → deploy.
4. ⬜ Test: F045 nhập CCCD/GPLX 1 lái xe VT → mở lệnh VT → nút in công việc → so với docx; gọi `PrintTransportPaperPdf` cho App. Gửi `docs/MOBILE_FCL_GIAY_VAN_TAI_PDF.md` cho đội App.
5. ⬜ Nhập GPLX hàng loạt từ Excel — chờ anh gửi file. ⬜ Dấu các chi nhánh khác (thêm `{BranchCode}.png`). ❓ Pháp chế: dấu in từ ảnh + dòng "Căn cứ TT63/2014".
## ▶ 2026-12-06 (2) — Innvie: khóa API tài khoản xưởng — ✅ NewAPI COMMIT, ✅ ĐÃ PUBLISH 07/12, chi tiết done.md
1. ✅ Publish BE sáng 07/12. ⬜ Báo Innvie: `VehicleGetAll` giờ gửi header `Api-Key`; login/changedpass/updateStatus/RequestNewAccount trả 410.
## ▶ 2026-12-06 — Lệnh FCL v2: GĐ1 export + GĐ2 sửa nhanh — ✅ SQL ĐÃ CHẠY, COMMIT, ✅ BE+FE ĐÃ PUBLISH 07/12; chi tiết done.md
1. ✅ Publish BE + deploy FE sáng sớm 07/12.
2. ⬜ Test: export tổng hợp + chi tiết có 5 cột cuối (cangNang, cangHa, ghichuLaixe, tgBatdau, tgKetthuc); lưu lệnh 1 chặng; không còn ô "Lái xe ghi nhận dầu".
3. ⬜ Gửi `docs/MOBILE_FCL_XEM_CHI_TIET_CONG_VIEC.md` cho đội App Mobile.
4. ❓ Trước GĐ3 cần anh chốt: màn opman có cho nhập cont hàng Domestic không; "Tên hàng hóa" in trống; "Thời gian vận chuyển dự kiến" = kết thúc − bắt đầu (giờ). GĐ4: cho thêm trạm sau khi có số lệnh tới trạng thái nào. GĐ5: ai nhập khung giờ (app lái xe hay điều độ web).
## ▶ 2026-12-05 — dGas3 chưa chạy được + Xưởng bỏ URL ghi cứng — ✅ NewAPI COMMIT, chi tiết done.md
1. ⬜ Xin Innvie: **API key dev mới + key production**, **Tenant ID** dev/prod (họ vẫn bắt `X-Tenant-Id`), **khi nào lên prod 2 API v1.3** (prod hiện 404).
2. ❓ Sửa `Dgas3ApiClient` gửi lại `X-Tenant-Id` khi config có `Dgas3TenantId` — chờ anh ok. Có key → test dev: start/complete/gửi lặp (NV046, 29C-522.94).
3. ⬜ Config server dGas3: `Dgas3BaseUrl=https://api-delta.innvie.vn` (không `/api`) + key prod; deploy bản mới; quyết cách gửi bù ~1.700 dòng (nút Gửi lại F047 còn đi API cũ).
4. ✅ Deploy BE cho fix xưởng (`RequestNewEmployeeController` đọc `InnvieUrlPath`) — đã lên cùng đợt publish 07/12. Khi Innvie có host prod cho xưởng: chỉ đổi `InnvieUrlPath` trên server.
5. ✅ Giấy vận tải: đã làm theo mẫu BBGH mới — xem mục 2026-12-07 (file 03/12 KHÔNG chạy).

## ▶ 2026-12-11 — Maersk: CHỐT TOÀN BỘ thiết kế concept, bước tiếp soạn SQL — CHƯA CODE; chi tiết memory `project_maersk_supplier_api_integration` + done.md
- ✅ Maersk (Vinay 11/12): đóng băng Giáng sinh, họp tuần 1–2 tháng 1/2027. FRO (67/61) = `carrierBookingNumber`; biển số gửi trước ≥2 giờ, đổi xe gửi lại updateTransportOrder; twinning gửi GPS riêng từng FRO.
- ✅ Anh chốt: lệnh FCL v2 ≤2 FRO; khung GPS từ Nhận lệnh/StartedDate → FinishedDate/Hoàn thành/trần 24 giờ; gửi biển số ngay khi FRO gắn lệnh + có xe; FRO nhập tay + upload Excel; menu cấp 1 mới "Kết nối đối tác" (đợt đầu F052 Quản lý FRO Maersk); gỡ FRO: chuyển lệnh ⇒ gửi lại biển số, không chạy nữa ⇒ nút "Từ chối FRO" (CARRIER_REJECTED + lý do), GPS gửi nhầm ⇒ DELETE (chưa làm, hỏi Maersk).
- 🟡 Đã soạn `NewAPI/migrations/Migration_MaerskFro_20261211.sql` (2 bảng Tbl_MaerskFro + Tbl_MaerskFroSendLog, 11 SP, menu PARTNERCONNECT + F052) — ⬜ anh duyệt + chạy → BE job `Services/Maersk/` + API → FE màn F052. Chưa có SP_MaerskFro_Import (chờ Excel mẫu). Chỉ xe nhà: chặn gắn lệnh thầu phụ.
- ⬜ Chờ Maersk: duyệt key (token vẫn 401 lúc 11/12), mã SMDS (chị Nhật Anh), scope, booking thử, chu kỳ 10 phút bắt buộc?, DELETE GPS gửi nhầm. Chờ Delta: file Excel FRO mẫu (không chặn).

## ▶ 2026-12-10 — Maersk: đã đăng ký portal, có đủ tài liệu Update API, chờ Maersk duyệt — CHƯA CODE; chi tiết done.md
- ✅ Thương đã tạo integration "Delta MSK API" (7/12): key Active, 2 API (Update + Ack) còn **Pending**. Gọi thử token preprod 10/12 → `401 ERR_GW_001 Invalid or expired Key` (key đúng, chưa được cấp quyền).
- ✅ Tài liệu đủ ở `docs/mearsk/spec/` (OpenAPI yaml, Authorisation Guide, payload mẫu). Anh chốt: KHÔNG gửi mốc đến/rời kho (Maersk tự suy từ GPS) ⇒ chỉ gửi CARRIER_ACCEPTED + biển số + GPS_UPDATE.
- ✅ (đã gửi, Vinay trả lời 11/12) Thương gửi email `docs/mearsk/email_maersk_20261210.txt` (nhắc duyệt + trả lời GPS trước order + cách test + 6 câu hỏi: mã SMDS/scope, booking thử, FRO = carrierBookingNumber?, lúc bắt đầu GPS, hạn biển số 2 giờ/đổi xe, twinning).
- ⬜ Portal hết Pending → chạy lại `docs/mearsk/maersk_token_test.ps1` (đọc `docs/mearsk/maersk_cred.txt` — file đã gitignore) → test updateTransportOrder + reportEvent với booking thử.

## ▶ 2026-11-30 — Tích hợp Maersk (IKEA GPS visibility) — ⚠ ĐÃ ĐƯỢC THAY bởi mục 2026-12-11 (1 lệnh ≤2 FRO, nhập tay FRO nên Excel không còn chặn) — CHƯA SQL/CODE — chi tiết done.md + memory `project_maersk_supplier_api_integration`
Đã chốt 30/11: (1) 1 lệnh FCL v2 = 1 FRO; (2) trường lái xe KHÔNG bắt buộc (giống Maersk); (3) job đặt trong **NewAPI** (Services/Maersk/), KHÔNG phải GpsAPI + FE có **màn "Quản lý FRO Maersk" riêng**; (4) KHÔNG đăng ký portal/webhook — Maersk xuất **Excel danh sách FRO**, Delta upload vào ERP.
Luồng job (quét 1–2 phút): (A) FRO đã gán lệnh + lệnh có xe ⇒ `/v1/updateTransportOrder` gửi Accept + biển đầu kéo/mooc (+ lái xe nếu có); (B) đổi xe ⇒ gửi lại; (C) lệnh status 2 ⇒ `/v1/reportEvent` GPS mỗi 10 phút, dừng khi status ≥3. Mốc đến/rời kho Maersk tự suy ra từ GPS. Có outbox/log + retry + trạng thái hiện trên màn FRO. Chưa có key trong appsettings ⇒ job tự bỏ qua.
- ⬜ **Chờ anh gửi file Excel FRO mẫu** (Maersk xuất) — BLOCKER để thiết kế bảng FRO + màn upload.
- ✅ (10/12) Đã có API key + Secret (Thương đăng ký portal) — còn chờ Maersk duyệt 2 API.
- ⬜ Sau khi có Excel: trình thiết kế SQL (bảng FRO upload theo số FRO, chống trùng khi upload lại + gán 1-1 lệnh FCL v2; bảng outbox/log gửi; SP `SP_<Bang>_<Action>`) → anh duyệt → code NewAPI job + Services/Maersk + FE màn Quản lý FRO (upload, gán lệnh qua picker, trạng thái đồng bộ).
- ⬜ Họp kỹ thuật lần 2 với Maersk (sớm nhất tuần sau 10/12) — câu hỏi đã gom vào email 10/12; enum đã có trong spec, không còn hỏi.
- ⏭ Giai đoạn 2 (nếu cần): webhook `POST /booking` + health endpoint + Ack để tự nhận FRO thay cho Excel — cần Cloudflare/WAF trước.

## ▶ 2026-11-30 (2) — dGas3: TẠM BỎ khóa API cũ — ✅ NewAPI COMMIT, chi tiết done.md
1. ⬜ Tắt API → build/deploy (BE-only).
2. ⬜ Phiếu Bổ sung chi phí bị chặn từ 13:00 28/11 tới lúc deploy KHÔNG tự gửi lại (lỗi chặn CanRetry=false) → bấm Gửi lại ở màn F047. Nếu Innvie đã đóng API cũ phía họ thì sẽ báo lỗi từ Innvie.
3. ❓ Anh quyết định sau: khóa lại (đổi `LegacyLockEnabled=true`) hay chuyển Bổ sung chi phí sang start+complete.

## ▶ 2026-11-30 — Fix BE: đổi/reset mật khẩu không kiểm tra kết quả Identity — ✅ NewAPI COMMIT, chi tiết done.md
1. ⬜ Tắt API → build/deploy → test: đổi mật khẩu "abcdef" (không có số) ⇒ phải báo lỗi; "abc123" ⇒ thành công; Innvie gọi garages/changedpass với mật khẩu sai quy tắc ⇒ `isAcknowledged=false`.
2. ❓ (Tùy chọn) FE `modal-mat-khau` resetPass hiện chỉ báo lỗi chung `UPDATED_ERR_MSG` — sửa 1 dòng để hiện lỗi cụ thể từ BE nếu anh muốn.

## ▶ 2026-11-27 — dGas3 v1.3 start/complete + khóa API cũ — ✅ NewAPI COMMIT+PUSH `19dbf34`, chi tiết done.md
1. ⬜ Tắt API → publish/deploy TRƯỚC 13:00 28/11. Config server: `Dgas3BaseUrl=https://api-delta.innvie.vn` (KHÔNG kèm `/api`) + `Dgas3ApiKey` production; `Dgas3TenantId` bỏ.
2. ⬜ Test: nhận + chốt 1 lệnh FCL v2 và 1 lệnh cũ → xem `Tbl_FuelDgas3Outbound`.
3. ⬜ (Làm sau) Phiếu Bổ sung chi phí chuyển sang start+complete — hiện bị chặn từ golive. Nút Resend/TestSend F047 cũng đang dùng API cũ.

## ▶ 2026-11-27 — DraftAPI `advanceSupplier` (Tạm ứng NCC cho KSNB) + ERP `AdvancesViewModel.SupplierCode` — ✅ ĐÃ COMMIT+PUSH, chi tiết done.md
- ⬜ Tắt API → build → deploy **cả ERP API** (trường `supplierCode`) **và DraftAPI** (endpoint mới).
- ⬜ Thêm tay `"advanceSupplier": [ 4, 5, 6, 7, 8 ]` vào `Draft:ReportAccess` trong `appsettings.json` trên server DraftAPI (file gitignore).
- ⬜ Test SG (branchId 5) 01–27/11: số dòng + tổng tiền khớp nút Export F021. Lệch → kiểm `SP_Advances_GetPaging` lọc `@UserId`/nhóm tạm ứng → gán phạm vi cho tài khoản KSNB trên ERP (không sửa code). Mốc KSNB: 30/11.
- ⚠ DraftAPI còn thay đổi CHƯA COMMIT từ phiên trước (không thuộc phiên này): endpoint `dispatchOrderExport` (lệnh cũ xe tải) + mở `dispatchOrder*` cho CN 4–9 + `BaoCao-KeToan-API.md` mục "Chọn đúng endpoint vận tải" — chờ anh xác nhận để commit riêng.

## ▶ 2026-11-27 — Lô hàng: mọi dropdown `appendTo="body"` (FE-only) — ✅ ĐÃ COMMIT+PUSH, chi tiết done.md
- ⬜ `ng build` + deploy FE (đi cùng đợt deploy BE+FE 23/11); test: mở Lô hàng, xổ Loại dịch vụ ở dòng cuối bảng dịch vụ → không bị khung modal che.

## ▶ 2026-11-18 — Báo giá KH: Gia hạn (chỉ Admin) + dropdown báo giá Lô hàng appendTo body — FE+BE ĐÃ COMMIT+PUSH, chi tiết done.md
- ⬜ Chạy `NewAPI/migrations/Migration_QuotationCustomer_Extend_20261118.sql` (delta.erp) — ⚠ TRƯỚC khi deploy BE.
- ⬜ Tắt API → build → deploy BE; `ng build` FE → deploy.
- ⬜ Test: Admin gia hạn HN2610222 (khách 589) → kiểm tra hiện lại trong dropdown Lô hàng của khách 589; tài khoản không phải Admin không thấy nút / API trả 403.
- ❓ Có cần màn xem lịch sử gia hạn (`Tbl_QuotationCustomerExtendLog`) không — chờ anh.

## ▶ 2026-11-18 — BẢO MẬT: còn lại sau khi vá đợt đầu — NewAPI đã commit+push `f14169f`, chi tiết done.md + `NewAPI/docs/security/`
- ✅ **ĐÃ CHẠY CẢ 4 SQL** (18/11): `Security_UserRole_InlineSQL_to_SP` (16 SP) + `Security_Fix_SP_AttachFiles` (hardening) + `Security_Incident` (khóa arx*) + `Security_ResetDefaultPassword` (đổi mật khẩu chung).
- ⬜ **REDEPLOY API `f14169f`** → test E2E: đăng nhập; đổi mật khẩu người khác → 403; non-Admin reset Admin → 403; gán/gỡ role; xem chi tiết user (không còn hash). Bản vá phân quyền CHỈ hiệu lực sau redeploy.
- ⬜ **Rà quét SP còn dynamic SQL** (`EXEC(@...)`) tìm injection khác — làm trước khi hạ quyền DB.
- ✅ (09/12, 15 chỗ — xem đầu file) **Chuyển nốt 5 file inline SQL → SP** (để hạ quyền DB về EXEC-only): CountryRepository (SELECT Country), FeeCodeRepository (SELECT FeeCodes), Dgas3AdditionalFeeSyncService, Dgas3DispatchOrderSyncService, Dgas3FclSyncService. Rồi mới soạn .sql revoke db_owner/datareader/writer/ddladmin + GRANT EXECUTE ON SCHEMA::dbo cho `delta.erp`.
- ⬜ **Xoay secret còn lại**: DB password, Api-Key, AWS, FCM; cập nhật Tokens:Key ở `PublishNet9/appsettings.json`; restart cả 2 API; chặn IP 180.178.51.186.
- ⬜ **Đợt 1 còn lại**: FallbackPolicy + khóa ~19 controller mở (danh sách trong plan doc).
- ❓ Đợt 2–3 (token 2 lớp + security stamp RAM, [IpAllowlist], trigger chặn ghi đè hàng loạt Users, lockout theo username, ép đổi mật khẩu lần đầu, 2FA Admin/IT, cảnh báo realtime) — chờ anh duyệt thứ tự.
- ❓ Chờ anh xác nhận: IP 14.232.219.199 (login Admin từ 30/10) là người nội bộ hay kẻ tấn công thứ 2? Có ai chủ động reset hàng loạt mật khẩu không? Danh sách IP văn phòng+VPN? Chỗ lưu secret?

## ★★ MỐC 2026-10-14 — anh xác nhận ĐÃ CHẠY SQL + DEPLOY HẾT các mục cũ (trước phiên 13/10)
⇒ Mọi dòng `⬜ chạy SQL` / `⬜ build/publish/deploy` ở các section 2026-10-02 → 2026-10-10 bên dưới (FCL v2 MỐC B + khóa lái xe, Export FCL TongKm, Chốt dầu bỏ chồng ngày + Source 7, Nhân viên Email cá nhân, dGas3 Đợt 2, Admin sửa phiếu cấp dầu đã xuất, F051 Thu chi Xưởng) coi như XONG. Verify read-only `sys.objects.modify_date`: `SP_DispatchOrderFCL_GetExport` 10/10 14:46, `SP_DriverFuelClosing_Update` 08/10 16:28, `SP_Employee_Create/Update` 05/10 15:58, `SP_DispatchOrderFCL_GetPerformance` 13/10 10:46. Còn lại ở các section đó: test E2E + các dòng ❓ chờ anh quyết.

## ▶ 2026-11-12 — Phiếu cấp dầu: Chốt dữ liệu lưu Giá thực tế (FE-only) — ✅ commit `e008d82` (tsc 0 lỗi) — chi tiết done.md
- ⬜ `ng build` + deploy FE; test: nhập Giá thực tế → Chốt → mở lại còn giá, `TotalCostIgas` = SL × giá.
- ❓ PA B (BE, chưa làm): job IGAS mặc định `RealOilPrice = OilPrice` thay vì 0.
- ❓ PA C (chưa làm): SQL điền `RealOilPrice = OilPrice` + tính lại `TotalCostIgas` cho ~1.300 phiếu đã chốt giá 0 — anh gọi mới soạn.

## ❓ 2026-11-12 — Phiếu thu/chi: lưu vết sửa/xóa + khóa sửa theo kỳ — CHỈ MỚI PHÂN TÍCH, chờ anh quyết có làm không
- Hiện không có lưu vết (chi tiết done.md). Hướng nếu làm: bảng log mới song song (cũ → mới theo trường + định khoản, ghi người/giờ xóa), không đụng `SP_Accounts_Update`; bàn bằng lời trước.
- Lệch quyền: API Accounts dùng `THU_*` cho cả phiếu chi, FE phiếu chi gate `CHI_*`.

## ❓ 2026-11-23 — Debit Note: "Cập nhật hóa đơn" kéo Ngày doanh thu lô tháng trước sang tháng sau — CHỈ MỚI ĐIỀU TRA (đọc DB), chờ anh chốt hướng
- Sự việc: tối 22/11 `hoai.hoang` (ACC) bấm "Cập nhật hóa đơn" 11 lần (19h01–21h04, 11 số HĐ, Ngày HĐ 22/11) → 1.795 debit Step 0 của DK0500025 + DK0500007 đổi Ngày doanh thu sang 22/11; 946 debit T10 ≈ 2.469 tr. Không phải hack.
- Ánh xạ FE ↔ DB: "Ngày lập" = `RefDate`, **"Ngày doanh thu" = `DebitDate`** (báo cáo tính tháng theo cột này), **"Ngày vận hành" = `AccountingDate`** (tên cột gây hiểu nhầm), "Ngày hóa đơn" = `InvoiceDate` (chuỗi). `DebitNoteDetail` không có ngày riêng (chỉ InvoiceDate chuỗi, WorkflowId trống) → chi tiết theo header.
- Màn `modal-debit-note-update-invoice` bắt buộc 2 ô: Ngày hóa đơn + **Ngày doanh thu** (`_ngayHT`, gửi tên `accountingDate`) → `UpdateDebtInvoice` → `SP_DebitNotes_UpdateInvoice` ghi vào `DebitDate` (đúng nhãn, chỉ tên biến nhầm). Ngày vận hành không bị đụng → còn nguyên ngày gốc; log `DebitDateChangegLogs` Type 1 có OldDate. Quyền `DEBITNOTES_UPDATE`, không khóa kỳ; bộ lọc `Step<2`.
- Câu hỏi nghiệp vụ cho anh: Ngày doanh thu có được khác tháng Ngày vận hành không? Misa đối chiếu theo ngày nào? Nếu không → bỏ/khóa ô Ngày doanh thu ở màn Cập nhật hóa đơn (SP mới song song) + khóa kỳ; khôi phục bằng file .sql (`DebitDate` ← `AccountingDate`/OldDate, có sao lưu). Phạm vi khôi phục chưa chốt.

## ✅ 2026-11-20 — Vé giấy lệnh xe nhà không hiện Mã phí (FeeId = 0) — SQL ĐÃ CHẠY, BE ĐÃ COMMIT `4f3e11e` (push 23/11), CHỜ deploy API
- Gốc giả định: app lái xe gửi thiếu `feeId` → 0 (web gán 659 = CP02043). Anh đã chạy `Migration_DispatchOrderTicket_FixFeeId0_20261120.sql` (bảng sao lưu `Bak_DispatchOrderTicket_FeeId0_20261120`).
- BE: `DispatchOrderTicketController` Create + Update gọi `NormalizeTicket` (FeeId<=0 → 659, Vat null → 0). CẦN deploy API.
- ⏸ 22/11 anh bảo BỎ QUA phần còn lại. ⚠ Nguyên nhân CHƯA chứng minh: vé 3051 (TotalCost 0) không thể qua SP _Create; đường Update/SetFinish chưa chặn.

## ⏭ 2026-11-07 — Lệnh LCL + CBT dựa trên FCL v2 — CHỐT Ý TƯỞNG (docx), CHƯA thiết kế SQL / CHƯA code
Tài liệu: `docs/lcl-cbt/So-sanh-lenh-van-chuyen-FCL-LCL-CBT.docx` (bản 16/11: +Số chì LCL, +Lịch sử cập nhật, +giao diện tab theo loại, +phân quyền B1/B2 theo loại, +Loại vận chuyển ở Job/công việc, +máy phát CBT) + kế hoạch `docs/lcl-cbt/Ke-hoach-trien-khai-LCL-CBT.docx` (bản 16/11, sửa trực tiếp XML; script build docx-js ở scratchpad phiên, không lưu repo).
- Đã chốt:
  - Dùng chung `DispatchOrderFCL` + "Loại lệnh" theo loại hàng hóa ở Job (anh tự bổ sung ở Job).
  - Địa điểm dùng chung `CustomerLocations` theo KH như FCL; điểm mới gửi duyệt theo luồng sẵn có, chưa duyệt thì KHÔNG dùng. Cảng, Sân bay, kho CFS chung danh mục Cảng.
  - Thêm/đổi điểm sau tạo lệnh = sửa lộ trình FCL (điều vận, tới trước B1), KHÔNG làm thao tác "Đổi điểm giao" riêng.
  - Dầu LCL = lít/100km của xe; CBT = định mức xe (hiện có = hàng nóng) + THÊM trường định mức hàng lạnh ở Danh mục phương tiện; CS chọn nóng/lạnh trên công việc.
  - Máy phát CBT (chốt 16/11): dùng nguyên section máy phát FCL v2 — điều vận nhập SỐ GIỜ (không giờ cắm/rút: CBT cũ 52/82 lệnh nhập `GeneratorHours`, giờ cắm 2, giờ rút 0), định mức điền sẵn 40ft 3,5 L/h / 45ft 4 L/h; điều vận sửa MỌI thông tin tới trước Duyệt B1 (giữ khóa `postB1Locked`). Lái xe chỉ xem trên app, thắc mắc → Zalo, điều vận nhập lại; KHÔNG nút Đúng/Báo sai, KHÔNG chặn B1, KHÔNG lưu trao đổi.
  - LCL chỉ giữ Kho CFS (ẩn Số chì, nâng/hạ, hãng tàu, Booking, HĐ ngoài/phụ phí); hàng xuất (theo loại hình Job) thêm T/g có mặt kho CFS do CS nhập + cut-off, hiện trên app.
  - CBT: T/g KH yêu cầu không bắt buộc; mốc cửa khẩu do CS ghi, không bắt buộc.
  - Duyệt B1 và chốt phân quyền như FCL.
- [x] 10/11 anh chốt: Công việc = list chung + nhãn màu; Thực hiện việc + Lệnh = TAB riêng theo loại theo quyền (không dựa Nhóm thực hiện); thêm Function LCL, CBT; B1 = quyền ACCEPT theo loại; B2 = quyền CLOSING theo loại + `Tbl_FclClosingScope` thêm Loại lệnh; Loại vận chuyển ở Job (không bắt buộc) + công việc (bắt buộc, KHÓA theo Job, dùng lại `ShippingTask.TaskType`: 0/NULL = cũ chưa phân loại coi là FCL, 1=FCL, 2=LCL, 3=CBT; sửa cùng đợt 3 chỗ FE cũ hiểu 0=FCL/1=LCL). Còn chờ: tên cột Job, cột Loại lệnh mới trên lệnh.
- [x] 16/11 chốt câu cuối (sai giờ máy phát → Zalo, điều vận nhập lại). 2 docx cập nhật bản 16/11: bỏ Q3 + mục 3.5 "Xác nhận giờ máy phát", 4.2 chỉ còn hiện giờ máy phát (chỉ xem); docx so sánh mục 8 không còn câu chờ.
- [ ] Sau đó: trình thiết kế phần nền (SQL) cho anh duyệt → pilot LCL → CBT → app lái xe.
- [x] 19/11 FE (tsc + ng build sạch, CHƯA commit/deploy): Loại vận chuyển ở Job = dùng lại `Shipment.ShippingType` (0 FCL/1 LCL/+2 CBT, CBT khóa cứng khi dịch vụ 1171, bắt buộc SE/SI như cũ); công việc `modal-shipping-task-cs` ô Loại vận chuyển bắt buộc, lấy theo Job + khóa, mở mọi loại hình Job, ẩn/hiện/đổi tên theo mục 3 docx, xóa giá trị trường ẩn khi lưu; sửa 0=FCL/1=LCL ở list CS, modal opman, modal view. Hằng số `shared/constants/transport-type.constants.ts`. Không cần SQL/BE. ✅ 23/11 ĐÃ COMMIT+PUSH (FE + NewAPI), CHƯA deploy.
- [x] Loại điểm giao nhận (MỌI loại kể cả FCL): SQL `Migration_ShippingTask_LocationType_V2_20261120.sql` anh ĐÃ CHẠY 22/11 (0/0 lệch, 46.424 công việc). BE: model +2 thuộc tính, 5 hàm `ShippingTaskRepository` gọi SP V2 (build 0 lỗi). FE: ô điểm gộp trong `modal-shipping-task-cs`, FCL v2 `addToRoute` ưu tiên loại điểm đã lưu, Copy ở list CS lấy loại điểm từ chi tiết (tsc + ng build sạch). ✅ 23/11 ĐÃ COMMIT+PUSH, CHƯA deploy, CHƯA chạy thử.
- [ ] Còn chờ anh chốt: tách form công việc theo loại (FCL về form gốc?) + tab theo loại ở list công việc CS chỉ Admin thấy để test. ⚠ Deploy BE + FE CÙNG LÚC (FE cũ gửi ngược loại điểm cũ khi đổi Job SE↔khác).
- [ ] Sau 1–2 tuần: file điền 2 cột cho công việc cũ theo 1174 + DROP 6 SP cũ.
- [ ] Test: tạo Job CBT → khóa CBT; công việc chọn Job đó → tự CBT + khóa; Job chưa có loại → bắt chọn; mở công việc cũ (0/NULL) → hiện FCL; FCL form không đổi.

## ▶ 2026-11-03 — FCL v2: tab Chi phí, đổi Số lượng không còn nhân Tổng (FE-only, tsc 0 lỗi) — ✅ commit+push, ✅ ĐÃ BUILD+DEPLOY 2026-11-07
- Chốt: "Số tiền" = thành tiền, Tổng = Số tiền + VAT (khớp app lái xe/`modal-execute-fcl`); `changeQuantity` gọi `changeCost`. Modal FCL cũ KHÔNG sửa.
- Dữ liệu: lệnh mới 0 dòng lệch; 3 dòng lệnh cũ lệch (vd FCL-VT251204/0049 Tổng 46tr) → anh chốt ĐỂ NGUYÊN.

## ▶ 2026-10-30 — FCL v2: xóa vé ETC (bảng Trạm thu phí) có xác nhận + chỉ người tạo lệnh/Admin (FE-only) — ✅ ĐÃ COMMIT+PUSH `3f88e5d` (tsc 0 lỗi), ✅ ĐÃ BUILD+DEPLOY 2026-11-07, còn test
- [ ] Test: người KHÁC người tạo (không Admin) không thấy nút xóa vé ĐÃ LƯU; dòng mới thêm chưa lưu vẫn bỏ được; hộp xác nhận hiện.
- Không chặn BE UpdateWithTO (anh chốt). Bảng "Vé ETC ngoài kế hoạch" (ghi thẳng DB) KHÔNG đổi.

## ⏭ 2026-10-31 — Log thay đổi lệnh FCL mới (không phải log duyệt) — SQL ĐÃ CHẠY (verify 09/11: 4 object tạo 30/10, 0 dòng); 09/11 BE nền + pilot Create/UpdateWithTO ĐÃ COMMIT+PUSH NewAPI `8cc307f`, ✅ ĐÃ PUBLISH 10/11 (verify: 20 dòng log/7 lệnh trong buổi sáng, nội dung đúng)
- 2026-11-09 BE nền (file mới, không sửa endpoint cũ): `Models/FCL/DispatchOrderFCLChangeLog.cs` (+Entry theo thứ tự cột TVP, +FclChangeLogConst), `Interfaces/FCL/IDispatchOrderFCLChangeLog.cs`, `Repositories/FCL/DispatchOrderFCLChangeLogRepository.cs`, `Services/FclChangeLog/` (Queue = Channel singleton, Worker = BackgroundService FIFO scope riêng, Diff = Fields/Rows/Summary whitelist), `Controllers/FCL/DispatchOrderFCLChangeLogController.cs` (`GetByRefNo`, chỉ Admin), `Program.cs` +2 dòng đăng ký.
- Anh chốt 09/11: ghi log CHẠY NỀN sau khi trả kết quả (đọc "trước" vẫn đồng bộ); chấp nhận mất log nếu restart đúng lúc; CÓ log khi Xóa lệnh; áp dụng cả FCL v2; làm log TRƯỚC rồi mới LCL/CBT.
- 09/11 PILOT BE (build 0 lỗi, chưa deploy): `Services/FclChangeLog/FclChangeLogBuilder.cs` (whitelist header 26 trường + máy phát 5 + cung đường chuỗi + công việc thêm/bớt + vé ETC/chi phí khóa theo TÊN#thứ tự vì SP ghi đè Id) · `DispatchOrderFCLController` +inject `FclChangeLogQueue`, +helper `EnqueueChangeLog`, `CreateWithTO` (1 dòng "Tạo lệnh") + `UpdateWithTO` (đọc trước đồng bộ → lưu → diff nền).
- [x] 10/11 anh publish BE; log chạy thật (Tạo lệnh, Tổng km/dầu, Cung đường, vé ETC thêm/xóa, Tóm tắt). Điểm cần cải thiện: công việc thêm/bớt chỉ hiện "Công việc #Id" (bản đọc lệnh không kèm JobId/Số cont) → sửa khi làm FE xem log.
- [ ] FE: nút "Lịch sử cập nhật" ở list `dispatch-order-fcl-new` (chỉ Admin) + modal `modal-fcl-change-log` gom BatchId.
- [ ] Gắn tiếp 9 endpoint còn lại: DriverUpdate, UpdateGenerator, Create/Update/DeleteFeeV2, Add/Update/DeleteEtcPenalty, Add/Update/DeleteExtraSegment (TransportOrderController), Delete.
- [ ] ❓ Xung đột: 30/10 chốt xem log = nút ở LIST, chỉ Admin; 09/11 em đề xuất timeline gộp trong modal FCL v2 → chờ anh chọn.
- File: `NewAPI/migrations/Migration_DispatchOrderFCL_ChangeLog_20261030.sql` (bảng `DispatchOrderFCLChangeLog` + type `TypeDispatchOrderFCLChangeLog` + `SP_DispatchOrderFCLChangeLog_Insert/_GetByRefNo`, toàn object mới).
- Đã chốt: log TỪNG TRƯỜNG, KHÔNG log lệnh cũ (IsLegacy=1), diff ở BE C# (không trigger), lỗi ghi log không làm hỏng lưu lệnh.
- [ ] Anh chốt danh sách trường header cần log (đề xuất: xe/mooc, lái xe 1-2, KH, ngày BĐ/KT, km, định mức/số lít dầu, bù dầu+lý do, thuê ngoài/NCC/chi phí thuê ngoài, ghi chú, tóm tắt) hay log mọi trường.
- Cung đường (anh chốt 2026-10-30, mục đích chỉ để truy trách nhiệm): mỗi lần Lưu mà tuyến đổi → 1 dòng Section=Segment, Old/New = "Điểm1 → Điểm2 → ... (N km)" (nối tên location theo thứ tự chặng + tổng km), chỉ ghi khi chuỗi khác. Cung đường phát sinh: 1 dòng tóm tắt/lần thêm-sửa-xóa (Section=ExtraSegment). KHÔNG log waypoint/tọa độ/trạm Vietmap/từng chặng.
- Xem log (anh chốt 2026-10-30): nút "Lịch sử cập nhật" ở LIST lệnh FCL mới (`dispatch-order-fcl-new`), CHỈ Admin thấy; BE endpoint `GetChangeLog` cũng chặn Admin; modal mới `modal-fcl-change-log` read-only, gom theo BatchId. Thứ tự: SQL → BE → FE.
- [ ] Pilot: UpdateWithTO (header + ETC) + CreateWithTO 1 dòng "Tạo lệnh" + nút "Lịch sử thay đổi" modal FCL v2 → anh duyệt → nhân rộng (Fee, Segment, ExtraSegment, EtcPenalty, Generator, DriverUpdate mobile).

## ▶ 2026-10-30 — DraftAPI cụm C Nghiệp vụ (3 endpoint) → XONG mức 1 KSNB — build 0 lỗi — tài liệu `DraftAPI/docs/BaoCao-KSNB-API.md` (đã gộp A–D 1 file)
Endpoint: `exportInvoice` (INVOICE), `revenue` (REPORTREVENUE), `shipmentNotDebit` (NOTDEBIT). 3 SP lọc KH theo PermissionCS chỉ khi AuthorisationLevel > 1 → `ai.report` (cấp 1) thấy mọi KH.
**Checklist publish 1 lượt (cụm A+B+C+D):**
1. ✅ Anh đã build + publish DraftAPI (cụm A+B+C+D) — 2026-11-03. Nếu deploy không ghi đè appsettings thì vẫn phải kiểm đủ khóa `ReportAccess:ai.report` của 4 cụm (A 10, B 6, C 3, D 6) trên server.
2. ⬜ ERP: thêm `/api/onleavemanagement/get` vào `Draft:ReadAllowlist` (appsettings server) → restart ERP API.
3. ⬜ IT cấp `ai.report` Xem — ⚠ 2026-11-05: 3 báo cáo công nợ 403 vì role IT-TEST có `DEBT2`+`DEBTREPORT` nhưng THIẾU `DEBT1` ("Công nợ phải thu") — ERP DebtController gắn DEBT1_VIEW cho mọi action → IT tick Xem DEBT1 cho IT-TEST. A: `THU`, `FUNDS`, `FUNDRESERVE`, `TKNOCO`, `DEBT1`; B: `PAYMENT`, `REPORTPAYMENT`, `EMPLOYEEDEBIT`, `ADVANCE`; C: `INVOICE`, `REPORTREVENUE`, `NOTDEBIT`; D: `OVERTIME`, `ONLEAVE`, `TIMEKEEPING`, `EMPLOYEE`, `F044` → đăng nhập lại.
4. ⬜ Cụm D mục 3 → anh chốt 2026-11-03 sửa SP: chạy `NewAPI/migrations/Migration_OverTime_OnLeave_AiReport_20261103.sql` (rollback `_Rollback.sql`). ❓ Còn chốt chi nhánh từng báo cáo (đang tạm 4–8).
5. ⬜ Test mỗi cụm 1 báo cáo + gửi mẫu `paymentDetail`.

## ▶ 2026-10-29 — DraftAPI cụm D Nhân sự (6 endpoint) — build 0 lỗi, ✅ commit+push DraftAPI `d18c882` — tài liệu `DraftAPI/docs/BaoCao-KSNB-API.md`
Endpoint: `overtime` (OVERTIME), `onLeave` (ONLEAVE), `onLeaveBalance` (không quyền → ERP allowlist), `timeKeeping` (TIMEKEEPING), `laborContract` (EMPLOYEE), `officeAttendance` (F044). Bỏ `onleave/getonleave` (theo user đang login) + `officeattendance/getdetail` (theo id, không kiểm được chi nhánh).
1. ✅ DraftAPI đã publish (2026-11-03). ⬜ Còn **deploy ERP API** vì `NewAPI/API/appsettings.json` thêm `/api/onleavemanagement/get` vào `Draft:ReadAllowlist` (hoặc chỉ sửa appsettings trên server rồi restart).
2. ⬜ IT cấp `ai.report` Xem: `OVERTIME`, `ONLEAVE`, `TIMEKEEPING`, `EMPLOYEE`, `F044` → đăng nhập lại.
3. ❓ `SP_OverTime_GetPaging`/`SP_OnLeave_GetPaging` chỉ cho xem mọi phòng ban khi role ở CN ∈ {Admin, HR, HR-M, GĐ, ACC, ACC-VT, ACC-VTM, TQ-TC} hoặc có dòng `PermissionOverTime`; `ai.report` đang role IT-TEST, 0 dòng PermissionOverTime → hiện ra **0 dòng**. → ✅ Anh chốt 2026-11-03: SỬA 2 SP (ALTER, chỉ thêm `OR @UserId = '<ai.report FEFE2FA9-…>'` vào nhánh xem mọi phòng ban; KHÔNG dùng PermissionOverTime để IsApprove giữ 0). ⬜ Chạy `NewAPI/migrations/Migration_OverTime_OnLeave_AiReport_20261103.sql` → test `overtime`/`onLeave` CN 6 có dữ liệu. Rollback: `Migration_OverTime_OnLeave_AiReport_20261103_Rollback.sql`.
4. ⬜ Ghi chú: nhánh ELSE của `SP_OnLeaveManagement_Get` (khi năm đã lưu bảng OnLeaveManagement) chọn lặp `Month01` → Month02-12 null. Hiện chưa năm nào ≥2025 lưu nên không ảnh hưởng; KHÔNG sửa SP cũ.

## ▶ 2026-10-29 — DraftAPI cụm B Tạm ứng–Thanh toán (6 endpoint) — build 0 lỗi, ✅ commit+push DraftAPI `0a22d5e` — tài liệu `DraftAPI/docs/BaoCao-KSNB-API.md`
Endpoint: `payments` (PAYMENT), `paymentDetail` (REPORTPAYMENT), `employeeDebitBalance`/`Summary`/`Detail` (EMPLOYEEDEBIT), `employeeDebitClosing` (ADVANCE). Bỏ các getById (id không kiểm được chi nhánh).
1. ✅ Anh đã publish DraftAPI (2026-11-03) — nếu deploy không ghi đè appsettings thì chép 6 khóa lên server.
2. ⬜ IT cấp `ai.report` Xem: `PAYMENT`, `REPORTPAYMENT`, `EMPLOYEEDEBIT`, `ADVANCE` → đăng nhập lại.
3. ⬜ Test `employeeDebitBalance` CN 6 ngày 30/09 + `paymentDetail` tháng 9; đối chiếu cột thật với tài liệu (cột `paymentDetail` chưa liệt kê đủ).
4. ✅ `employeeDebitDetail` không lọc chi nhánh là ĐÚNG nghiệp vụ (anh xác nhận 2026-10-29) — giữ nguyên, không kiểm thêm.

## ▶ 2026-10-28 — DraftAPI 10 báo cáo Kế toán + SP báo cáo lệnh FCL cũ — chi tiết done.md
1. ✅ Đã chạy `NewAPI/migrations/Migration_DispatchOrderFCL_GetLegacyReport_20261028.sql` (bản đã sửa Ambiguous column) — anh xác nhận 2026-10-28.
2. ✅ Anh đã build/publish DraftAPI mới (2026-10-29). Nếu deploy không ghi đè appsettings thì vẫn phải kiểm 10 khóa mới `Draft:ReportAccess:ai.report` có trên server.
3. ⬜ IT cấp `ai.report` quyền Xem: `THU`, `FUNDS`, `FUNDRESERVE`, `TKNOCO`, `DEBT1` → đăng nhập lại.
4. ⬜ Test `fundReserve` CN 6 tháng 9; đối chiếu tên cột thật với `BaoCao-KSNB-API.md`. Nếu đúng quyền mà 0 dòng → kiểm SP kế toán có lọc theo `@UserId` (gán quỹ/phạm vi).
5. ❓ Chi nhánh cho 10 báo cáo kế toán đang tạm CN 4-8 — chờ anh chốt.
6. ⬜ Sau khi cụm Kế toán chạy ổn: cụm B Tạm ứng–Thanh toán (PAYMENT, EMPLOYEEDEBIT, REPORTPAYMENT, ADVANCE), C Nghiệp vụ (INVOICE, REPORTREVENUE, NOTDEBIT), D Nhân sự (+1 allowlist `onleavemanagement/get`), rồi mức 2/3 (nhiều endpoint không gắn quyền → cần `Draft:ReadAllowlist`).
7. ✅ SP GetLegacyReport KHÔNG làm endpoint — anh chỉ tự chạy SP lấy kết quả (chốt 2026-10-29).

## ▶ 2026-10-26 — DraftAPI phân quyền báo cáo theo tài khoản + chi nhánh (`Draft:ReportAccess`) — build 0 lỗi, DraftAPI KHÔNG có git — chi tiết done.md
1. ✅ Đã publish DraftAPI (2026-11-03). Nếu deploy không ghi đè `appsettings.json` → chép tay mục `Draft:ReportAccess` lên server (thiếu = mọi báo cáo 403).
2. ⬜ IT tạo `ai.report`: role ở 1 chi nhánh (vd CN 6) với `REPORTDEBITDETAIL_VIEW`, `DISPATCHORDER_VIEW`, `FCL_VIEW`, `FCL_EXPORT`. Giới hạn chi nhánh từng báo cáo nằm ở config DraftAPI, không cần role ở cả 5 CN.
3. ⬜ Test: ai.report gọi `dispatchOrderFclReport03` với branchId 4 → 403; branchId 6 → có dữ liệu.
4. ⬜ Skill báo cáo chạy ổn bằng ai.report → xóa khối `"ai.delta"` trong `Draft:ReportAccess` + restart DraftAPI; (tùy) gỡ 4 quyền ERP trên của ai.delta ở MỌI chi nhánh nó có role — làm SAU, gỡ sớm thì skill đang chạy bằng ai.delta lỗi 403.
5. ❓ ai.delta vẫn gọi THẲNG được ERP `get-report-01-draft` + `workflow/report01` (không gắn quyền). Muốn bịt hẳn phải sửa BE ERP (chặn theo username/quyền) — chờ anh quyết.
6. ✅ DraftAPI đã có git: github.com/funneo/DeltaSoftDraftAPI (commit d15c2f7, 2026-10-28). `appsettings.json` KHÔNG commit — mẫu ở `appsettings.example.json`.

## ▶ 2026-10-25 — Xuất Excel phiếu thu/chi thêm cột Ghi chú (BE-only) — ✅ ĐÃ COMMIT+PUSH NewAPI (build 0 lỗi) — chi tiết done.md
1. ⬜ Tắt API → build/publish BE → xuất thử Excel Phiếu thu + Phiếu chi: cột J "Ghi chú" có dữ liệu.

## ▶ 2026-10-19 → 10-23 — HRM chi nhánh/xuất Excel (FE) + SP LocationDetails + rà quyền HR + VisBot — FE ✅ ĐÃ COMMIT+PUSH (tsc 0 lỗi) — chi tiết done.md
1. ⬜ `ng build` + deploy FE → Admin/cấp 0 chọn chi nhánh khác ở Ngoài giờ / Nghỉ phép / Đi muộn về sớm / Chấm công: list đổi ngay + Xuất Excel đúng chi nhánh.
2. ⬜ Anh chạy `NewAPI/migrations/Migration_DispatchOrderFCL_GetLocationDetails_20261022.sql` (đã sửa `Tbl_Ports`→`Ports`, đã thêm DK05) → `EXEC dbo.SP_DispatchOrderFCL_GetLocationDetails '2026-09-01','2026-09-30',0`. File NewAPI CHƯA commit (cùng `Query_LG_DauBinhQuan_T09_20261019.sql` — truy vấn LG anh bảo gác).
3. ❓ Quyền HR chờ anh quyết: thêm ClaimRequirement cho API HR đang thiếu (ưu tiên `ApproverPermission*`, `OnLeave/GetExport`, `OnLeaveManagement/Get`); BE chặn đổi chi nhánh với user không phải Admin/cấp 0; thống nhất mã quyền F045/F046 cho Hồ sơ NV/HĐLĐ (hiện API dùng EMPLOYEE). Ngoài giờ: anh tự đọc `SP_OverTime_GetPaging`.
4. ❓ VisBot: chọn phương án A/B; key Gemini; góp ý lời thoại; chốt phần B (quy tắc nghiệp vụ) + D (giọng điệu); cho commit repo VisBot.

## ▶ 2026-10-16 — Nhật ký đổi mật khẩu (SQL+BE) — ✅ ĐÃ COMMIT+PUSH (build 0 lỗi), CHỜ chạy SQL + deploy — chi tiết done.md
1. ⬜ Anh chạy `NewAPI/migrations/Migration_Sys_PasswordChangeHistory_20261016.sql` (delta.erp) — TRƯỚC khi deploy BE (deploy trước thì đổi mk vẫn chạy, chỉ không ghi log).
2. ⬜ Tắt API → build/publish BE.
3. ⬜ Test: reset mk 1 user test ở màn Quản lý user → `SELECT TOP 20 * FROM dbo.PasswordChangeHistory ORDER BY ChangedDate DESC` thấy dòng `ADMIN_RESET`, ChangedByName = anh.
4. ❓ Chờ anh: vá `garages/changedpass` (chỉ cho user IsExternal) + `account/resetpass` (thêm ClaimRequirement USER_UPDATE); FE chặn bấm Đăng nhập dồn; nới rate limit login. Hỏi Innvie có đồng bộ/đổi mk 13–16/10 không; khối 7–8 của file Diag chưa có kết quả.

## ▶ 2026-10-15 — FCL v2: xem POD + Ảnh hiện trường lái xe up từ app (FE-only) — ✅ ĐÃ COMMIT+PUSH (tsc 0 lỗi), CHỜ `ng build` + deploy + test — chi tiết done.md
1. ⬜ `ng build` + deploy FE → mở 1 lệnh mới (status>1) mà lái xe đã up ảnh: tab POD + "Hình ảnh hiện trường" phải có file. ❓ Chưa xác minh app up vào `DispatchOrderAttachFiles` (skill fcl-mobile-api chỉ ghi ảnh dòng phí) — nếu vẫn trống thì truy endpoint app dùng.
2. ⬜ Test nút upload: chỉ admin/`FCL_CLOSING` thấy, up được ở mọi status; người khác chỉ xem.

## ▶ 2026-10-13 — CHƯA deploy (việc của phiên 13/10)
1. ⬜ FE (ĐÃ COMMIT 14/10, tsc 0 lỗi, chưa `ng build`): modal Dầu mua ngoài tiền mặt — sửa ô Số hóa đơn trùng `name="taxNumber"` với ô MST (gõ ô này nhảy ô kia); list Dầu mua ngoài tiền mặt — thêm cột Người tạo + ô lọc (`createdByName` SP trả sẵn). ⏸ List Dầu mua ngoài CBT chưa thêm cột; chưa tra phiếu cũ có lẫn Số HĐ/MST.
2. ⬜ DraftAPI (KHÔNG phải git repo, build 0 lỗi): 5 action chuyển tiếp mới trong `DraftReportController` — `debitNoteDetail`, `workflowReport01`, `dispatchOrderReport03`, `dispatchOrderFclReport03`, `dispatchOrderFclExport` (anh chốt: AI KHÔNG gọi thẳng ERP, mọi thứ qua DraftAPI giống BC01). ⚠ Anh đã publish 14/10 06:14 = bản TRƯỚC khi sửa `dispatchOrderFclReport03` (06:18, luôn gửi gType "0" vì `SP_DispatchOrderFCL_Report03_02` không tồn tại) → AI báo lỗi "Could not find stored procedure" → **publish lại DraftAPI**. Hướng dẫn cho AI: `DraftAPI/docs/BaoCao-KeToan-API.md`. ❓ DraftAPI chưa có git — chờ anh cho repo remote để init + push.
3. ⬜ ERP API: thêm `"/api/workflow/report01"` vào `Draft:ReadAllowlist` trong `appsettings.json` TRÊN SERVER + restart API (repo đã sửa + ĐÃ COMMIT 14/10).
4. ⬜ Anh phân quyền tài khoản AI: `REPORTDEBITDETAIL_VIEW` (dòng menu tên "Chi tiết Debit-Note BỎ", không phải REPORTDEBITDETAILFILTER), `DISPATCHORDER_VIEW`, `FCL_VIEW`, `FCL_EXPORT` → đăng nhập lại → gọi thử 5 endpoint. Lưu ý BC chi tiết debit lọc KH theo AuthorisationLevel (>1 = chỉ KH được gán).
5. ❓ Báo cáo định kỳ tối chủ nhật cho kế toán (anh Tri/Thủy, 6 báo cáo × 3 chi nhánh): chờ chốt khoảng ngày, nơi nhận file, gộp/tách file. ❓ Có chặn cứng token nháp gọi thẳng ERP không (hiện chỉ là quy ước; draft-web còn gọi thẳng ERP lấy danh mục).
6. ❓ Lệnh `FCL-VT261008/0047`: bị tính 2 KH vì có điểm "Lô CN02, KCN Quang Minh" (địa điểm của Hercules, Id 31) dù chỉ gán công việc của Đường sắt (Bắc) → `vu.to` không chốt được; chờ anh quyết (trang.nguyen chốt / đổi quy tắc tính KH theo công việc).

## ✅ 2026-10-13 — FCL getPerformance: trả số container của công việc gán vào lệnh (cho app mobile) — SQL ĐÃ CHẠY (13/10 10:46), chờ app test
- `SP_DispatchOrderFCL_GetPerformance` chưa trả số container → thêm cột `ContainerNumbers` (từ `ShippingTask.ContainerNumber` qua `DispatchOrderFclDetailed`, bỏ trùng/rỗng, cách nhau dấu phẩy). BE ViewModel đã có sẵn property → không deploy BE/FE.
1. ✅ Anh đã chạy `NewAPI/migrations/Migration_DispatchOrderFCL_GetPerformance_ContainerNumbers_20261013.sql` → app gọi `api/DispatchOrderFcl/getPerformance` kiểm field `containerNumbers` (vd lệnh `FCL-VT261012/0077` → `SKLU2307770, TCLU3352831`).
- Ghi nhận: màn web "Thực hiện lệnh" sẽ tự hiện số cont ở cột Container (chung 1 dòng, không sửa FE — anh chốt không cần); vài công việc nhập cả số seal vào ô số cont → SP trả nguyên văn.

## ▶ 2026-10-10 — FCL Export (tổng hợp + chi tiết): Tổng km = 0 với lệnh MỚI — SQL ĐÃ SOẠN, CHỜ anh chạy
- `SP_DispatchOrderFCL_GetExport` cộng 12 cột km kiểu lệnh cũ → lệnh mới (IsLegacy=0) ra 0 (tháng 9: 1.508 lệnh mới, km thật 244.018). Sửa: bọc CASE theo IsLegacy ở cả 2 nhánh, lệnh mới đọc `TongKm`; lệnh cũ giữ nguyên công thức.
1. ⬜ Anh chạy `NewAPI/migrations/Migration_DispatchOrderFCL_GetExport_TongKmIsLegacy_20261010.sql` (ALTER 1 SP, không cần deploy BE/FE) → export lại tháng 9 kiểm cột TongKm.
2. ⏸ Chưa làm (chờ anh gọi): lọc cũ/mới theo trang đang đứng (SP hiện trả cả hai); cột km từng chặng/tên cảng-nhà máy trống với lệnh mới.

## ❓ 2026-10-10 — FCL v2: sau "Từ chối B2" (5→3) không ai sửa được cờ tránh trạm — CHỜ anh chọn hướng (chưa code)
- Hiện phải bấm thêm Từ chối B1 (3→2) lái xe mới sửa được. Hướng: (1) giữ 2 bước; (2) cho điều vận tích tránh trạm ở status 3 (cần kiểm SP UpdateWithTO có ghi IsPassed không); (3) từ chối B2 về thẳng 2 (sửa SP ChangeStatus — không khuyến nghị). Chi tiết done.md.

## ▶ 2026-10-10 — FCL v2 về MỐC B + khóa lái xe sau khi đã nhận lệnh (FE+BE) — ✅ ĐÃ COMMIT+PUSH (tsc + dotnet build 0 lỗi), CHỜ deploy + test — chi tiết done.md
- Sửa tự do tới trước Duyệt B1 (status 0–2); riêng Lái xe 1 + SĐT khóa từ status>=2 (FE `driverLocked`, BE `UpdateWithTOAsync` nhánh `else if`). Không SQL. Chi tiết: memory `project_fcl_route_lock_policy`.
1. ⬜ Tắt API → build/publish BE + `ng build --configuration production` deploy FE — lên CÙNG LÚC.
2. ⬜ Test: lệnh status 1 đổi xe/lái xe/cung đường → Lưu → mở lại đúng; lệnh status 2 đổi xe/cung đường được, ô lái xe khóa, đổi xe không kéo đổi lái xe; lệnh đã Duyệt B1 khóa hết.
3. ❓ Chờ anh xác nhận: "Lái xe ghi nhận dầu" có khóa theo lái xe không (hiện KHÔNG khóa); nút Lưu vẫn bắt chọn Chặng cuối khi tạo mới (giữ nguyên bản 06/10).
- Mục "2026-10-06 → 10-08 … MỐC A" bên dưới: phần mốc khóa FCL đã bị thay bởi mục này; các phần khác còn hiệu lực.

## ▶ 2026-10-08 — Chốt dầu: SP_DriverFuelClosing_Update bỏ kiểm tra chồng ngày + tính thiếu mua dầu ngoài (Source 7) — SQL ĐÃ SOẠN, CHỜ anh chạy
- Lỗi "Khoảng … bị chồng với phiếu chốt khác của cùng xe" khi Sửa/Duyệt: Create không so khoảng ngày, Update có so → 23 phiếu nháp kẹt (FE bấm Duyệt cũng gọi Update trước). Update còn quên Source=7 trong `@SupOper` (Create + FE có).
1. ⬜ Anh chạy `NewAPI/migrations/Migration_DriverFuelClosing_Update_BoChongNgay_Source7_20261008.sql` (ALTER 1 SP, không cần deploy BE/FE; cuối file có 2 SELECT kiểm tra).
2. ❓ 3 phiếu ĐÃ DUYỆT lệch số vì thiếu Source 7 (Id 146 `DFC-202607-096`, 178 `DFC-202608-027`, 179 `DFC-202608-028`): header lưu công ty CHI lái xe trong khi đúng là THU — chờ anh quyết cách sửa (file UPDATE riêng / hủy duyệt làm lại) + kiểm đã chi tiền theo số sai chưa.
3. ⬜ Sau khi chạy: 3 phiếu nháp có Source 7 (Id 329/330/331) duyệt bình thường là đúng.

## ▶ 2026-10-06 → 10-08 — FCL v2 về lại MỐC A + bật 3 nút EUP/VETC; dGas3; VIS/VETC; SSL — ✅ ĐÃ COMMIT+PUSH (FE+BE), CHỜ deploy FE + test — chi tiết done.md
1. ⬜ `ng build --configuration production` + deploy FE. BE trên server (DLL 04/10) vốn đã là MỐC A → không bắt buộc deploy BE cho việc này; lần publish BE tới sẽ kèm `PersonalEmail` (nhớ chạy SQL 05/10 TRƯỚC).
2. ⬜ Test FCL v2: tạo mới chưa chọn Chặng cuối → không có nút Lưu; Lưu xong mở lại → xe/lái xe/cung đường/trạm khóa; 3 nút Check trạm EUP / Đối chiếu VETC / Hành trình GPS-EUP hiện lại.
3. ❓ dGas3 — chờ anh quyết: (a) gửi bù 1.167 lệnh FCL chốt trước 06/10 15:00? (b) làm worker tự gửi lại dòng lỗi tạm thời (522 dòng đang đứng)? (c) hỏi Innvie vì sao chưa gọi về (0 completion, 0 yêu cầu thu chi; đường dẫn `api/Garages/completions` khác tài liệu của họ)? (d) sửa mã lặp tiền tố `FCL-FCL-`. Vẫn chờ URL/Tenant/API key production.
4. ❓ VIS/VETC — chờ kết quả gặp Thắng/TGĐ VETC + anh chốt 7 điểm (mục 3.7 của `NewAPI/docs/KeHoach_VIS_VETC_20261008.docx`) rồi mới thiết kế SQL "Sổ giao dịch VETC". CHƯA code.
5. ⬜ Chị Trang: 57 lệnh bị từ chối chốt chưa gửi lại + 7 lệnh đang chờ chốt (danh sách trong `docs/fcl-cho-chot-thang-9-2026.md`).
6. ⏰ SSL 115.84.178.66 hết hạn 12/04/2027 → gia hạn với PA Việt Nam cuối tháng 3/2027.
- Mục "2026-10-05 … MỐC B / bỏ Chặng cuối" bên dưới: phần FCL đã bị thay bởi mục này (hiện hành = MỐC A); phần Nhân viên Email cá nhân vẫn còn hiệu lực.

## ▶ 2026-10-05 — Nhân viên Email cá nhân (SQL+BE+FE) + FCL v2 MỐC B / bỏ Chặng cuối (FE+BE) — ✅ ĐÃ COMMIT+PUSH, CHỜ chạy SQL + deploy + test — chi tiết done.md
1. ⬜ Chạy `NewAPI/migrations/Migration_Employee_CreateUpdate_PersonalEmail_20261005.sql` (login delta.erp) — ⚠ TRƯỚC khi deploy BE (BE truyền `@PersonalEmail`, chưa chạy → lưu nhân viên lỗi "too many arguments").
2. ⬜ Tắt API → build/publish BE + `ng build --configuration production` deploy FE — lên CÙNG LÚC (mốc khóa FCL phải khớp FE/BE).
3. ⬜ Test Nhân viên: tài khoản có `EMPLOYEE_HR` nhập Email cá nhân → Lưu → mở lại còn; tài khoản không quyền không thấy Email cá nhân + Ghi chú, lưu xong 2 giá trị vẫn nguyên.
4. ⬜ Test FCL v2: tạo lệnh không chọn Chặng cuối vẫn Lưu được; lệnh status 1–2 đổi xe/lái xe/cung đường → Lưu → mở lại đúng; lệnh đã Duyệt B1 khóa; nút Duyệt B1 hiện bình thường.
5. ❓ Chờ anh quyết: `modal-employee-hr` có ẩn Email cá nhân + Ghi chú theo quyền không; có sửa lỗi lệch cột INSERT có sẵn trong `SP_Employee_Create` không (file riêng).
- Về MỐC A (khóa ngay khi Lưu) khi sếp yêu cầu: xem bảng ở memory `project_fcl_route_lock_policy` — 1 dòng FE + 1 dòng BE.

## ▶ 2026-10-03 — dGas3 Đợt 2: cắm 3/4 điểm còn lại (Duyệt bổ sung chi phí + Chốt lệnh FCL cũ/mới) — ✅ ĐÃ COMMIT 2026-10-04 (chi tiết done.md), CHƯA deploy/test
- `DispatchOrderAdditionalFeeController.UpdateState`: Status=3 → `SyncAdditionalFeeAcceptedAsync(RefNo)`.
- `DispatchOrderFCLController.UpdateState` (Status=6, không phải từ chối) + `ChangeStatus` (ActionType ChotLenh) → `SyncFclClosedAsync(refNo)`. ⚠ Nút "Chốt lệnh" ở list FCL MỚI gọi `UpdateState` cũ (status=6) cho cả lệnh v2 ⇒ `SyncFclClosedAsync` bỏ tham số isLegacy, tự đọc `DispatchOrderFCL.IsLegacy` (SourceType 3/4, tiền tố FCLLGC-/FCL-).
- Sửa `Dgas3AdditionalFeeSyncService`: chỉ gửi khi `Type=0` (trước chỉ loại Type=1 → Type=2 "Không thanh toán" có dầu vẫn bị gửi; SP gốc không ghi nhận dầu cho Type=2 — năm 2026 có 6 phiếu như vậy).
- Anh chốt: lệnh/phiếu xe thuê ngoài (IsSubcontractors=1) KHÔNG gửi ở CẢ 4 điểm — FCL + AdditionalFee đã loại sẵn, thêm loại ở `Dgas3DispatchOrderSyncService` (pilot trước đó không loại; kiểm DB: chưa có dòng thầu phụ nào bị gửi).
- Gọi đồng bộ, nuốt lỗi (không chặn chốt) giống pilot DispatchOrder cũ. `SP_DispatchOrderFCLStatusLog_Add` cũng gọi Chotdau nhưng KHÔNG có BE nào gọi SP này.
1. ⬜ Tắt API build/publish → chốt thử 1 lệnh FCL v2, 1 lệnh FCL cũ, duyệt 1 phiếu bổ sung có dầu Type=0 → xem màn F047.
2. ⚠ **CẤU HÌNH ĐANG TRỎ SANDBOX DEV**: `appsettings.json` `Dgas3BaseUrl=https://api-dev-erp.innvie.vn`, TenantId mẫu `362387869790208` (repo; cần kiểm bản trên server). Thực tế `Tbl_FuelDgas3Outbound` (22/09→03/10): 224 OK / 509 lỗi 502 + 13 timeout (chờ gửi lại) / **1577 lỗi 404 "driver or vehicle ... could not be resolved in this tenant"** (137 lái xe lỗi vs 17 thành công — sandbox chỉ có ít dữ liệu mẫu). ⇒ Cần đối tác cấp URL + Tenant + API key PRODUCTION, rồi gửi bù các dòng lỗi qua màn F047.
3. ⬜ Gỡ action test tạm `FuelDgas3MonitorController.TestSend` (đã đủ 4/4 điểm).

## ▶ 2026-10-03 — Phiếu cấp dầu (modal-driver-fuel-approval): Admin sửa được phiếu ĐÃ XUẤT khi CHƯA chốt — FE-only, ✅ ĐÃ COMMIT 2026-10-04 (chi tiết done.md), CHƯA deploy/test
- Getter `exportLocked = status>0 && !(isAdmin && !approved)` thay `entity.status>0` ở 9 ô (mã IGAS, Cây dầu Delta, kho dầu, NCC, lý do, Km đầu/cuối, số lượng, giá). Nút/khối hiển thị theo status giữ nguyên. `SP_DriverFuelApproval_Update` không chặn theo trạng thái → không sửa BE/SQL.
- Phạm vi: chỉ Tạm ứng dầu + Cấp dầu chung (type<2). `modal-fuel-summary` (Cấp dầu theo lệnh) CHƯA đổi.
1. ⬜ `ng build --configuration production` + deploy FE → test: Admin mở phiếu đã xuất chưa chốt → sửa số lượng/giá → Lưu → mở lại đúng; sau Chốt dữ liệu → khóa lại; user thường vẫn khóa như cũ.
2. ⚠ Phiếu Cây dầu Delta đã gửi IGAS: sửa số lượng ở ERP KHÔNG gửi lại IGAS.

## ▶ 2026-10-02 — SP_GetPayments_Driver: phiếu bổ sung chi phí ghi nhận theo Type — ✅ SQL ĐÃ CHẠY (2026-10-02 11:43), CHỜ TEST — chi tiết done.md
Nút "Thanh toán" ở list Lệnh vận chuyển (modal-phieu-chi-lenh → `SP_GetPayments_Driver` nạp khoản, `SP_Accounts_CreateForDriver` lưu). Nhánh phiếu bổ sung lọc cứng `o.DriverId`, không xét `DispatchOrderAdditionalFee.Type` (0 người ghi nhận dầu / 1 người lập phiếu / 2 không thanh toán). Sửa theo đúng quy tắc của `SP_DispatchOrderAdditionalFee_UpdateState`: Type 0 → `ISNULL(FuelDriverId,DriverId)`, Type 1 → `V_Users.EmployeeId` của CreatedBy, Type 2 → bỏ.
1. ✅ Anh đã chạy `NewAPI/migrations/Migration_GetPayments_Driver_AdditionalFeeType_20261002.sql` (verify `modify_date` 2026-10-02 11:43; không cần deploy BE/FE).
2. ⬜ Test: chọn 1 lái xe có phiếu bổ sung Type=2 chưa chi → không còn hiện; lệnh có người ghi nhận dầu khác lái xe → phiếu Type=0 hiện ở người ghi nhận dầu.
3. ✅ Anh chốt: 4 nhánh còn lại GIỮ NGUYÊN (lọc theo `DriverId`), chỉ chỉnh phần `DispatchOrderAdditionalFee`.

## ⏹ 2026-10-02 — FCL v2: quay lại KHÓA NGAY khi Lưu (yêu cầu ban đầu) + ẩn 3 nút GPS/EUP/VETC — ĐÃ BỊ THAY 2026-10-05 (về MỐC B + bỏ Chặng cuối, xem mục trên; đây = MỐC A, giữ để tham chiếu; 3 nút ẩn vẫn còn hiệu lực)
Anh chốt: bỏ "sửa tự do tới trước Duyệt B1" (bản 2026-08-24), quay lại khóa ngay khi có RefNo; quy trình đề xuất/duyệt sửa lệnh chờ anh Nghĩa. Khóa TUYỆT ĐỐI (lệnh bị từ chối nhận cũng khóa — muốn đổi xe/lái xe thì xóa lệnh lập mới); khôi phục cả bắt chọn "Chặng cuối" mới hiện nút Lưu khi tạo mới. Chi tiết: memory `project_fcl_route_lock_policy`.
- FE `modal-dispatch-order-fcl-v2`: `routeConfirmed = !!refNo || flagXem`; nút Lưu `status<3 && (refNo || lastSegmentFinal)`; 3 nút Check trạm EUP / Đối chiếu VETC / Hành trình GPS-EUP ẩn bằng `false &&`. tsc 0 lỗi.
- BE `DispatchOrderFCLRepository.UpdateWithTOAsync`: phục hồi từ DB vô điều kiện (bỏ `&& existing.Status > 2`), trả lại `allowDetailed = Status < 3`. Compile 0 lỗi. Không SQL.
1. ✅ Đã commit + push FE + BE (2026-10-02).
2. ⬜ Tắt API → build/publish BE + `ng build --configuration production` deploy FE (nên lên CÙNG LÚC).
3. ⬜ Test: tạo lệnh mới chưa chọn Chặng cuối → không có nút Lưu; Lưu xong mở lại → xe/lái xe/cung đường/trạm khóa; vẫn sửa được chi phí, bù dầu, tóm tắt, ghi chú, công việc, cung đường phát sinh; lệnh bị từ chối → Lưu = gửi lại lái xe cũ.

## ▶ ĐANG MỞ (2026-09-30) — FCL v2 "trạm thu phí nhảy lung tung" — CHƯA RÕ NGUYÊN NHÂN
Rà code: bản 30/09 (18c6193) chỉ sửa giá, không đụng lấy danh sách trạm. 3 nghi phạm: (a) "Lưu mặc định" sai cho cặp điểm; (b) Vietmap trả tuyến khác nhau; (c) `_rebuildSegments` find theo cặp điểm → 2 cung trùng cặp A→B dùng chung mảng `listStations`.
1. ⬜ Anh gửi 1–2 số lệnh bị lỗi (hoặc chạy SELECT `Tbl_RouteSegmentDefault*`) để khoanh vùng.

## ⏸ EUP & Điều vận (GPS + VETC, tránh trạm/tắc/idling/dầu) — TẠM GÁC (anh bảo 2026-09-30), CHỜ ANH GỌI
Đã giao báo cáo khả thi `NewAPI/docs/PhanTich_KhaThi_EUP_DieuVan_20260930.docx` (2 PA có/không Webhook, lộ trình GĐ0–GĐ5, câu hỏi EUP/VETC, việc anh cần chốt). Chưa thiết kế SQL/code. Nền nghiệp vụ: memory `project_toll_avoidance_driver_reimbursement`.

## ✅ MỐC 2026-09-30 — anh xác nhận XONG HẾT: deploy FE (giá trạm sửa tay + Lưu mặc định, Thanh toán double dòng, Vay cá nhân chống duyệt trùng, Debit Note), chạy SQL phiên 25/09 + PersonalLoan, test VETC Phase 2, xử lý dữ liệu (phiếu double, 202600139, chi tiền tổng hợp NCC), duyệt TollStation_MatchReview — chi tiết done.md
Còn lại dạng tùy chọn (⏸, chỉ làm khi anh gọi):
- IsManual cho `Tbl_RouteSegmentDefault_Stations` (giữ màu trạm tay).
- BE trả lỗi cụ thể từ SP thay "Cập nhật lỗi"; rà kiểu "+1 bước" ở Tạm ứng / Đặt cọc cont / Thanh toán.
- Chặn double dòng thêm ở `SP_Payments_Update`.
- Debit Note phân trang SERVER nếu vẫn chậm; SP lọc nháp targetEmployeeId OR employeeId.
- VETC: backfill hàng chờ lệnh cũ; tự gắn cờ nghi né trạm (Vietmap vs VETC) — xem thêm phân tích EUP `NewAPI/docs/PhanTich_KhaThi_EUP_DieuVan_20260930.docx`.
- SP_Accounts_Create: UPDATE Advances theo @AdvanceId chạy cho cả loại 1-6 (ghi nhận, chưa sửa).

## ▶ Thu chi theo yêu cầu PM Xưởng (F051) — SQL ĐÃ CHẠY (2026-10-02), BE+FE ĐÃ COMMIT+PUSH (build 0 lỗi), CHỜ deploy + test với Xưởng — mục tiêu chốt cuối tuần — chi tiết done.md
Ý tưởng (anh chốt): Xưởng đẩy yêu cầu thu/chi (4 loại: 1 Chi trả trước, 2 Chi trả sau, 3 Thu trả trước, 4 Thu trả sau) qua API Api-Key → màn thủ quỹ 2 tab Chi/Thu, tích 1..n yêu cầu cùng chiều → viết 1 phiếu chi/thu (modal-phieu-chi/thu có sẵn; thủ quỹ tự chọn NCC/KH vì chỉ lưu TÊN) → `SP_Accounts_Create @TypeAccount=8 + @GarageRequestIds` cùng transaction đánh dấu "Đã viết phiếu" + AccountId. Module MỚI (dựa ý tưởng F018, không dùng lại). Nghiệp vụ xưởng (trả trước/sau, TT 1 phần) ERP không quan tâm. RawJson lưu nguyên văn → modal "Xem chi tiết" dựng có cấu trúc + tab JSON gốc. Không API báo ngược (Excel không yêu cầu). Đã viết phiếu thì KHÔNG cho xóa (SP_Accounts_Delete không sửa; khi nào cho xóa xử lý sau).
1. ✅ Anh đã chạy `NewAPI/migrations/Migration_GaragePaymentRequest_20260928.sql` (2026-10-02 14:17, verify read-only: bảng + 4 SP + `@GarageRequestIds` ở `SP_Accounts_Create` + F051 VIEW/ACCOUNT).
2. ⬜ Gửi `NewAPI/docs/Garage_API_PaymentRequest_2026-09-28.md` (mục 13 Upsert, 14 Cancel) cho bên Xưởng.
3. ✅ BE (2026-10-02, `dotnet build` 0 lỗi, đã commit): enum `F051`; `Models/Garage/GaragePaymentRequest.cs` + `IGaragePaymentRequest` + `GaragePaymentRequestRepository`; `GaragesController.PaymentRequestUpsert`/`PaymentRequestCancel` (Api-Key, đọc body thô để lưu nguyên văn `Item` vào RawJson, lỗi → 400 envelope); `Controllers/Accounting/GaragePaymentRequestController` GetPaging/GetById (F051_VIEW); `Accounts.GarageRequestIds` + `AccountRepository.CreatedAsync` truyền `@GarageRequestIds` (chỉ khi TypeAccount=8).
4. ✅ FE (2026-10-02, tsc + `ng build` 0 lỗi, đã commit): trang `/main/accounting/garage-payment-request` (nút Cần chi/Cần thu, lọc trạng thái mặc định "Chờ viết phiếu" không lọc ngày, gom nhóm theo tên đối tượng, tích nhiều dòng cùng chi nhánh → Lập phiếu chi/thu gate `F051_ACCOUNT`); `modal-garage-payment-request` (xem chi tiết + tab JSON gốc); `modal-phieu-chi`/`modal-phieu-thu` nhận `typeAccount=8` + `garageRequestIds` + `branchId` + `represent` (phiếu chi loại 8 vẫn cho đổi loại đối tượng).
5. ✅ Anh chốt: số tiền phiếu = tổng các yêu cầu (FE khóa ô số tiền, SP chặn lệch > 0.01); chi nhánh phiếu = chi nhánh yêu cầu (SP chặn; FE chỉ cho chọn yêu cầu cùng chi nhánh).
6. ⬜ Tắt API build/publish BE + `ng build --configuration production` deploy FE (SQL đã chạy nên thứ tự BE/FE không còn ràng buộc) → đăng nhập lại; gán quyền F051 (VIEW/ACCOUNT) cho thủ quỹ — viết phiếu còn cần `THU_CREATE` (endpoint `api/accounts/Create`).
7. ⬜ Test E2E (CHƯA test chạy thật — bảng đang 0 dòng): gọi `Api/Garages/PaymentRequestUpsert` (Postman, header `Api-Key`) tạo 2 yêu cầu chi cùng chi nhánh → hiện ở tab Cần chi → tích cả 2 → Lập phiếu chi → lưu → 2 yêu cầu sang "Đã viết phiếu" kèm số phiếu; gửi lại Upsert/Cancel cho yêu cầu đã viết phiếu → 400; thử lệch chi nhánh / sai Api-Key (401).
8. ⏸ (Ghi nhận) BE không kiểm `F051_ACCOUNT` khi tạo phiếu loại 8 (giống loại 7 — chỉ gate nút ở FE); `SP_Accounts_Delete` chưa xử lý phiếu loại 8 (xóa phiếu thì yêu cầu vẫn "Đã viết phiếu").

## ▶ Phiên 2026-09-22 — TollStation match review chờ duyệt, VETC Phase 1 chờ tài khoản — chi tiết done.md
1. ✅ Đã chạy cả 3 SQL (2026-09-22, verify qua `sys.objects.modify_date` read-only): `Migration_Reports_CP03_FixDiffAnchor_20260922.sql` (`SP_ReportCP03` sửa 10:52), `Migration_Reports_CP03Detail_20260922.sql` (`SP_ReportCP03Detail` tạo 10:17 — riêng `SP_ReportCP03Diff` cùng file không thấy tồn tại, có thể chỉ chạy phần đầu; không sao vì SP này chỉ là bản tham khảo phụ, hướng chính đã dùng ALTER `SP_ReportCP03`), `Migration_FCL_UnlockAfterDeny_20260922.sql` (`SP_DispatchOrderFCL_UpdateWithTO` sửa 15:09).
2. 🟡 Anh báo ĐÃ DUYỆT (2026-09-30) `NewAPI/docs/TollStation_MatchReview_20260922.xlsx` → CÒN: em đọc cột `ChonLam`/`GhiChu` bản đã duyệt để soạn `Migration_TollStation_LinkNewLocations_<date>.sql` (UPDATE `StartLocation`/`EndLocation`).
3. 🟡 **VETC**: ĐÃ điền Username/Password vào `appsettings.Development.json` + `appsettings.Production.json` (2026-09-24). IP public server ĐÃ gửi VETC whitelist (máy dev KHÔNG gọi được VETC → chỉ test được sau khi publish). CÒN: publish ERP API (VetcApiController; kiểm `appsettings.Production.json` trên server có mục `VetcApi`) + `ng build`/deploy FE → test nút "Đối chiếu VETC" trong modal lệnh FCL (đã chuyển từ list sang modal). Ổn thì bỏ nút EUP.
3b. ⬜ **BC01 site nháp**: endpoint DraftAPI `/api/draftReport/report01` đã chạy thật (xem done.md 2026-09-24). CÒN: màn BC01 trong draft-web; quyết định kiểm quyền theo user (hiện mọi user login-draft xem hết KH); tối ưu thêm SP_Report01_V2 nếu cần.
4. ➡ VETC Phase 2 — đã code 2026-09-28, xem section phiên 2026-09-28 ở đầu file.
5. ⬜ `ng build` + deploy FE (badge/filter "Bị từ chối", banner modal, trang `etc-reconciliation`, nút "Đối chiếu VETC") — SQL đã chạy nên có thể deploy FE ngay để test tính năng "sửa lại lệnh bị từ chối" + báo cáo CP03 hết chênh lệch ảo; deploy lại API (VetcApiController mới) khi tiện, chưa gấp vì thiếu creds VETC thì API tự trả lỗi 400 rõ ràng, không crash.

## ★★ MỐC 2026-09-20 — anh xác nhận ĐÃ DEPLOY HẾT (FE + các mục chờ deploy trước đó)
`ng build --configuration production` sạch (exit 0, chỉ warning cũ) rồi anh đã đẩy lên. ⇒ Mọi dòng `⬜ ng build` / `⬜ deploy` ở các section FCL từ 2026-09-03 → 2026-09-18 bên dưới (lệnh cũ=thầu phụ/mới=xe nhà, Tránh trạm/GPS-EUP/ẩn Km, vé ETC ngoài kế hoạch, VAT 8% ETC, điểm đi/đến đầy đủ, nút xóa chi phí, bỏ listEtcPenalty, list FCL cũ isLegacy=1) coi như XONG. Anh xác nhận ĐÃ CHẠY cả 2 SQL (`Migration_DispatchOrderFCL_EtcPenalty_20260908.sql`, `Migration_DispatchOrderFCLEtc_Vat8Percent_20260911.sql`) ngày 2026-09-20. Còn lại chỉ test E2E.

## ▶ FCL — list MỚI (`dispatch-order-fcl-new`): bê Export + Thanh toán từ list cũ, sắp lại toolbar, fill chiều dọc — FE-only, tsc 0 lỗi, CHỜ ng build + deploy + xem trên trình duyệt (2026-09-21) — chi tiết done.md
1. ⬜ `ng build --configuration production` + deploy FE, refresh xem: hàng 1 = tiêu đề + nút action (phải), hàng 2 = bộ lọc; trang phủ hết chiều dọc; padding/gap 5px.
2. ⬜ Test Export (Tổng hợp/Chi tiết) + Thanh toán (mở modal phiếu chi) trên list mới.
3. ⚠ Cần xác nhận: `export()` KHÔNG gửi `isLegacy` (nguyên xi list cũ) → nếu BE `getExport` không tự lọc thì file Excel từ list mới có thể lẫn lệnh FCL cũ. Chưa đọc BE để kiểm — chờ anh muốn kiểm/lọc.
4. ⏸ Yêu cầu "bổ sung phần cấp dầu từ lệnh ở FCL cũ qua FCL mới" (2026-09-21) CHƯA XÁC ĐỊNH ĐƯỢC nút/tính năng cụ thể: list + modal FCL cũ không có nút tên "Cấp dầu"; modal v2 đã có đủ trường dầu; "Cấp dầu theo lệnh" là trang riêng `driver-fuel-approval` (nút "Tổng kết" → `SP_DispatchOrder_GetForSummary` đã gộp cả FCL v2). Chờ anh chỉ rõ màn/nút — không code gì.

## ✅ FCL — trang list CŨ bỏ trộn lệnh mới (isLegacy=0) — FE-only, ✅ ĐÃ DEPLOY (2026-09-20), CHỜ TEST (2026-09-18)
Anh phát hiện trang list FCL cũ (`dispatch-order-fcl.component.ts`) đang hiện TRỘN cả lệnh legacy lẫn lệnh mới (isLegacy=0) — do component có sẵn logic `useV2` tự chọn modal cũ/mới theo từng dòng (dòng 341) nhưng `loadData()` chưa từng set filter `isLegacy`.
- **Review xác nhận toàn chuỗi đã sẵn sàng, KHÔNG cần sửa SQL/BE**: `SP_DispatchOrderFCL_GetAll` đã có `@IsLegacy bit = NULL` (lọc `IS NULL OR m.IsLegacy=@IsLegacy`) từ lúc làm TO refactor; BE controller đã truyền `obj.Item?.IsLegacy` xuống; FE service `getAll()` đã đọc query param `isLegacy` map vào `item.isLegacy`. Chỉ thiếu đúng 1 chỗ: trang cũ không set param này.
- **Fix**: thêm `.set("isLegacy", "1")` vào `HttpParams` trong `loadData()` — trang cũ giờ chỉ hiện lệnh legacy thật; `dispatch-order-fcl-new.component.ts` (trang mới) vốn đã đúng chuẩn tự set `isLegacy=0` từ đầu, không đổi gì.
- Anh chốt qua AskUserQuestion: GIỮ NGUYÊN `useV2`/`viewModalV2` (dead code vô hại sau khi lọc, không dọn ngay).
1. ✅ `ng build` + deploy FE (2026-09-20).
2. ⬜ Test E2E: mở trang FCL cũ → chỉ còn hiện lệnh legacy, không còn lệnh mới lẫn vào.

## ★★ GpsAPI — API riêng cung cấp GPS xe cho Khách hàng — Giai đoạn 1+2 CODE XONG, build 0 lỗi (2026-09-18)
Process .NET 9 độc lập tại `D:\Delta\DeltaSoft\GpsAPI\` (tiền lệ DraftAPI) — KH gọi kèm token cố định (header) → GpsAPI kiểm tra biển số có thuộc KH đó không (gán theo mã DK05) → hợp lệ mới proxy sang EUP (Eupfin v3, tái dùng logic `EupfinController.cs`, dùng CHUNG credentials `EupfinV3*` với NewAPI) lấy vị trí thực tế, trả kết quả tối giản. Kế hoạch đầy đủ: [GpsAPI/GpsAPI-plan.md](../../../../GpsAPI/GpsAPI-plan.md).
- ⚠ **SỬA QUAN TRỌNG 2026-09-18 (lúc chọn test data phát hiện)**: mã DK05 nằm ở **`dbo.Customer.CustomerCode`** (bảng KH thật dùng Shipment/DispatchOrder), KHÔNG PHẢI `SalesCustomer` như ghi ban đầu (2 bảng khác nhau, `SalesCustomer` chỉ phục vụ CRM/báo giá sales-marketing). Ví dụ verify: `Customer.Id=595` → `CustomerCode=DK0500223` → "CÔNG TY TNHH LÔ-GI-STÍC PANTOS VIỆT NAM". Kéo theo: tab "GPS" Giai đoạn 3 phải gắn vào **`modal-customer`** (`src/app/shared/components/danhmuc/modal-customer/`, dùng `CustomerService`→`api/customer/*`) — KHÔNG PHẢI `modal-sales-customer` (nhắm nhầm lúc đầu). May mắn KHÔNG có FK cứng nên dữ liệu SQL đã chạy không bị ảnh hưởng, chỉ cần sửa lại hiểu biết + đích Giai đoạn 3.
- **Đã chốt (2026-09-18)**: (1) EUP credentials dùng chung NewAPI; (2) schema DB riêng `gps` (cùng database chính) + **login SQL Server riêng `gps_app`** (credential riêng để GpsAPI tự kết nối DB, kiểu `draft_app` — KHÔNG phải màn hình đăng nhập) chỉ GRANT EXECUTE đúng 3 SP hẹp (`GetByToken`/`CheckOwnership`/`RequestLog_Insert`), không SELECT/INSERT thẳng bảng, không đụng `dbo` — cách ly khỏi ERP; (3) quản lý gán biển số/token = **1 TAB MỚI trong modal `modal-customer`** (SỬA 2026-09-18, xem trên — KHÔNG PHẢI `modal-sales-customer` như chốt ban đầu, KHÔNG tạo màn list riêng) — chỉ hiện khi sửa KH đã tồn tại; (4) 1 biển số chỉ thuộc 1 KH (unique filtered index); rate-limit 3 lớp (IP 120/phút, token 60/phút, token+biển số 1/10s) + audit log tầng ứng dụng (`Microsoft.AspNetCore.RateLimiting` .NET 9 có sẵn, số đọc từ config nới/siết sau không cần sửa code).
- ⚠ **Rủi ro hạ tầng đã ghi nhận**: server HIỆN CHƯA có Cloudflare/WAF/reverse-proxy chặn DDoS tầng mạng (expose thẳng Kestrel/IIS). Không chặn code Phase 1 nhưng PHẢI xử lý (khuyến nghị Cloudflare free tier) trước khi cấp token cho KH thật đầu tiên.
- ✅ **SQL ĐÃ CHẠY XONG cả 3 file (2026-09-18)** — tại `GpsAPI/`:
  1. ✅ `Migration_GpsAPI_Schema_20260918.sql` (login delta.erp) — schema `gps` + 3 bảng (`CustomerVehicle`/`CustomerToken`/`RequestLog`) + 5 SP phía ERP + 3 SP phía GpsAPI.
  2. ✅ `Migration_GpsAPI_Login_20260918.sql` — CREATE LOGIN + USER `gps_app`. Lần đầu chạy bằng `delta.erp` bị lỗi quyền (15247/15007, không phải sa/sysadmin) — đã sửa file thêm TRY/CATCH + VERIFY, chạy lại bằng `sa` thành công.
  3. ✅ `Grant_GpsApp_ErpAccess_20260918.sql` (login delta.erp) — GRANT EXECUTE 3 SP cho `gps_app` + DENY toàn bộ schema `dbo`.
- ✅ **Giai đoạn 1+2 ĐÃ CODE (2026-09-18), `dotnet build` 0 lỗi 0 warning** — project `.NET 9` tại `GpsAPI/` (port 44370, `.sln` đã tạo):
  - `Program.cs` — rate-limit 2 lớp đầu (IP+token) qua `PartitionedRateLimiter.CreateChained` global middleware (`Microsoft.AspNetCore.RateLimiting`), HTTPS/HSTS, Swagger CHỈ mở ở Development (khác DraftAPI mở mọi env — chủ động siết hơn vì internet-facing), KHÔNG bật CORS.
  - `Data/GpsRepository.cs` — clone pattern `DraftRepository.cs` (SqlConnection + Dapper trực tiếp, không cần adapter riêng), gọi đúng 3 SP `gps.SP_CustomerToken_GetByToken`/`SP_CustomerVehicle_CheckOwnership`/`SP_RequestLog_Insert`.
  - `Services/EupClient.cs` + `Services/PlateNormalizer.cs` — clone logic thật từ `EupfinController.cs` (NewAPI).
  - `Controllers/GpsController.cs` — `POST /api/gps/realtime` đủ flow: check token → validate format biển số (regex) → **lớp rate-limit thứ 3 (token+biển số, cooldown `IMemoryCache`)** → check ownership → gọi EUP → trả DTO tối giản → audit log (nuốt lỗi log, không chặn response).
  - `appsettings.json` — ✅ `EupfinV3BaseUrl/ApiKey/ConsumerId` đã điền (copy từ `NewAPI/API/appsettings.Development.json`, giá trị thật). ⚠ Password `gps_app` trong connection string **VẪN LÀ PLACEHOLDER `CHANGE_ME_StrongPassw0rd!`** — anh xác nhận 2026-09-18 chưa đổi lúc chạy SQL, chủ động để vậy test trước, **sẽ đổi sau**. PHẢI đổi cả 2 chỗ đồng bộ trước khi go-live thật (mật khẩu login SQL Server + connection string này).
- ✅ Test data thật đã chèn (`TestData_Insert_20260918.sql`, `GpsAPI/`) — Pantos (`Customer.Id=595`), biển `15C-126.60`, token `delta-pantos-...`, gọi qua đúng 2 SP `gps.SP_CustomerVehicle_Add`/`SP_CustomerToken_Create` (không insert thẳng bảng).
- ✅ Test thủ công `POST /api/gps/realtime` qua instance đang chạy của anh (curl trực tiếp `https://localhost:44370`, không đụng process anh đang test bằng Swagger) — **XÁC NHẬN ĐÚNG**: không header → 401 ProblemDetails chuẩn (`[ApiController]` tự bọc, cố tình trả 401 GIỐNG NHAU cho thiếu header lẫn token sai — tránh lộ thông tin cho kẻ tấn công); có đúng token+biển số → 200, trả dữ liệu GPS THẬT từ EUP. Lỗi 401 anh gặp lúc test Swagger ban đầu là do thiếu/sai header trên UI, KHÔNG PHẢI bug code.
- ✅ **Giai đoạn 3 ĐÃ CODE (2026-09-21)** — dùng ĐÚNG 5 SP đã có sẵn trong `gps` schema (không cần SQL mới):
  - BE (NewAPI): `Models/Gps/GpsCustomerVehicle.cs`+`GpsCustomerToken.cs`, `Interfaces/Gps/IGpsCustomer.cs`, `Repositories/Gps/GpsCustomerRepository.cs`, `Controllers/Gps/GpsCustomerController.cs` (GetVehicles/AddVehicle/DeleteVehicle/GetToken/CreateToken). Token sinh ở BE dạng `delta-{customerId}-{random 32 ký tự}` (KHÔNG lookup tên/mã KH để làm đẹp — theo nguyên tắc Simplicity First). Chuẩn hóa biển số clone ĐÚNG `NormalizeForMatch` của `EupfinController.cs`. Permission mới **F050** (VIEW/CREATE/DELETE) — đã thêm vào `FunctionCode.cs`, **CHƯA có SQL grant** (Functions/ActionInFunctions/Permissions) — cần soạn + anh chạy trước khi phân quyền được. `dotnet build` 0 lỗi.
  - FE: `shared/models/danhmuc/gps-customer.model.ts`, `shared/services/danhmuc/gps-customer.service.ts`, thêm tab "GPS" vào `modal-customer.component.html/ts` (đúng khuôn `<tabset>` có sẵn, giống tab "Địa điểm giao nhận hàng") — bảng biển số (thêm/xóa) + ô token che bớt (nút Hiện/Ẩn) + nút Tạo token mới (confirm vì thu hồi token cũ ngay). Chỉ hiện khi `entity.id>0` + có quyền `F050_VIEW`. `ng build` 0 lỗi.
1. ⬜ **SQL đã soạn, CHỜ ANH DUYỆT + CHẠY**: `NewAPI/migrations/Migration_GpsAPI_F050_Grant_20260921.sql` (Functions IsMenu=0 + ActionInFunctions + Permissions Admin, VIEW/CREATE/DELETE) — chưa chạy, chưa ai có quyền test tab GPS thật. Cần RELOGIN sau khi chạy.
2. ⬜ Test E2E: gán biển số qua tab GPS → gọi GpsAPI đúng biển số/token → nhận vị trí; tạo token mới → token cũ bị thu hồi (gọi lại 401).
3. ⬜ Tắt API build lại (khóa DLL) + `ng build` production + deploy.
4. ⬜ Xử lý hạ tầng DDoS + **đổi mật khẩu `gps_app` thật** trước khi go-live KH thật.

## ★ Đọc email ETC tự động (VETC/ePass) để cập nhật vé ETC thực tế — Ý TƯỞNG ĐÃ CHỐT, CHƯA CODE (2026-09-16)
Nhà mạng ETC (VETC/ePass) tự gửi email khi xe qua trạm (mailbox Gmail công ty nhận). Mục tiêu: đọc email tự động, ghi nhận vé ETC thực tế (biển số/trạm/giờ/tiền), sau này đối chiếu với ETC ước tính hiện có (`DispatchOrderFCLEtc`, sinh từ Vietmap).
- **Kiến trúc đã chốt**: 1 **service/worker riêng** (console app độc lập, KHÔNG chạy trong NewAPI) — poll IMAP Gmail (App Password) theo chu kỳ cấu hình được; mỗi vòng lặp tự đọc lại cấu hình từ DB (đổi cấu hình có hiệu lực ngay, không cần restart service). Lý do tách riêng: tránh phụ thuộc lúc tắt/build lại API chính (đang bị khóa DLL).
- **Ghi nhận**: mỗi email → ghi log thô (toàn bộ nội dung + trạng thái xử lý: thành công/lỗi parse/không match được xe) + dữ liệu đã parse thành công (biển số, trạm, giờ qua trạm, số tiền, mã vé nếu có) vào bảng riêng. Chống xử lý trùng bằng lưu `messageId` đã xử lý trong DB (không dựa vào flag đã đọc trên Gmail).
- **FE**: 1 trang MỚI "Nhật ký ETC Email" — list log (thời gian/trạng thái/biển số/trạm/tiền/raw content khi lỗi) + nút "Cấu hình" trên toolbar mở **modal** (theo đúng convention modal ERP: IMAP host/port/SSL/user/pass/chu kỳ poll/bật-tắt/sender filter + nút "Test kết nối" + Lưu). Không tách 2 trang riêng.
- **Bảo mật**: mật khẩu IMAP mã hóa bằng `RsaKeyService` sẵn có (không viết mã hóa mới).
- **Quyền**: permission riêng (vd `ETC_EMAIL_xxx`), chưa chọn FunctionCode — xem lưu ý trùng F047/F048 ở mục "⚠ TRÙNG FunctionCode" bên dưới, chọn mã CHƯA dùng.
- **CHƯA CÓ** mẫu email thật (anh sẽ gửi sau) → parse logic (cấu trúc HTML/text, cách tách biển số/trạm/tiền) CHƯA thiết kế được, đang chặn bước soạn schema bảng log/SQL.
1. ⬜ Chờ anh gửi mẫu email ETC thật (VETC/ePass) để thiết kế parser + finalize schema bảng config + bảng log.
2. ⬜ Sau khi có mẫu email → soạn thiết kế SQL (bảng config, bảng log, SP) trình anh duyệt trước khi code BE/FE.
3. ⬜ Đối chiếu tự động với `DispatchOrderFCLEtc` (ước tính) — để giai đoạn sau, sau khi giai đoạn 1 (ghi nhận + xem log) chạy ổn.

## ▶ FCL v2 — Tách VAT 8% cho vé ETC — FE đã sửa, SQL soạn xong, CHỜ anh chạy SQL + deploy + test (2026-09-11) — chi tiết done.md
Giá Vietmap trả (`route-tolls`) không có cấu trúc trước-VAT/VAT/tổng — FE cũ hardcode `Vat=0, Cost=TotalCost`. Đã sửa FE (`_splitVat()` trong `_syncEtcFromSegment`/`_recomputeAutoEtcPrices`): Sau VAT giữ nguyên (giá trạm thật) → `VAT=floor(SauVAT×8/108+0.5)` → `TrướcVAT=SauVAT−VAT`.
1. ⬜ Anh chạy `NewAPI/migrations/Migration_DispatchOrderFCLEtc_Vat8Percent_20260911.sql` (login delta.erp) — soát block `[0] PREVIEW` trước, chỉ sửa 585 dòng ETC lệnh FCL v2 đang Vat=0, KHÔNG đụng lệnh legacy. Không cần deploy BE.
2. ✅ `ng build --configuration production` verify sạch tại máy dev (2026-09-14, exit code 0, chỉ warning cũ có sẵn — jsqr CommonJS + CSS nesting `modal-route-compare`). ⬜ **Anh tự đẩy `dist/web-app/` lên server thật** (máy dev không có quyền/đường lên server production) + restart.
3. ⬜ Test E2E: cung có trạm 196.000đ → bảng ETC hiện Trước VAT ~181.481 / VAT ~14.519 / Tổng 196.000.

## ▶ FCL v2 — Hiện đầy đủ điểm đi/điểm đến ở bảng Cung đường — FE-only, CHỜ commit + deploy (2026-09-13)
Bảng "Cung đường vận tải" cắt ngắn `locationName` còn 15 ký tự + `…`, anh yêu cầu hiện đầy đủ không cắt.
- `modal-dispatch-order-fcl-v2.component.html`: bỏ `slice:0:15` + hậu tố `…`, hiện nguyên `locations[i]?.locationName`.
- `.component.scss`: `.skt-td-route` đổi `flex-wrap: nowrap`→`wrap`; `.skt-loc-name` bỏ `max-width/overflow/ellipsis`, thêm `white-space: normal; word-break: break-word` để tự xuống dòng.
- (Nút "Check EUP"/"Hành trình GPS-EUP" từng bị ẩn tạm 2026-09-11 theo yêu cầu, rồi **bật lại luôn trong cùng phiên 2026-09-13** — net: không đổi so với ban đầu, không cần làm gì thêm cho phần này.)
1. ⬜ Anh xác nhận rồi em commit + `ng build` + deploy cùng đợt VAT 8%.

## ▶ FCL v2 — Cờ "Tránh trạm" (IsPassed) bị xóa khi điều vận lưu lệnh — ✅ SQL + reset đã chạy hết (2026-09-10), CHỜ ng build + test E2E — chi tiết done.md
`SP_DispatchOrderFCL_UpdateWithTO` xóa + chèn lại toàn bộ `DispatchOrderFCLEtc` không kèm `IsPassed` → mỗi lần điều vận Duyệt B1 (gọi `updateWithTo`) xóa cờ "Tránh trạm" lái xe đã tick. Fix: đổi khối ETC sang khuôn `SP_Payments_Update` (TVP→#temp → UPDATE/DELETE/INSERT, không đụng `IsPassed`) + index `IX_DispatchOrderFCLEtc_RefNo`.
1. ✅ Đã chạy `NewAPI/migrations/Migration_FCL_WithTO_EtcIsPassed_20260910.sql` (verify live OK: `_UpdateWithTO` block `#Etc`, `_CreateWithTO` có `IsPassed`, index tồn tại). Không cần redeploy BE.
2. ✅ Đã chạy `Fix_FCL_ResetRejectedClosing_ToStatus2_20260910.sql` (22 lệnh Status=3) + `Fix_FCL_ResetChoChot_ToStatus2_20260910.sql` (16 lệnh Status=5 có ETC chưa tick) với `@Commit=1`.
3. ⬜ `ng build` + deploy FE (đổi nhãn "Trốn vé"→"Tránh trạm", nút Hành trình GPS-EUP, ẩn Km đầu/cuối — commit `87dfb0b`/`14528ef`/`1e3c37f`).
4. ⬜ Test E2E: lệnh vừa reset (Status=2) → tick "Tránh trạm" → Hoàn thành → điều vận Duyệt B1 → mở lại cờ vẫn còn ✅ → chốt cờ vẫn nguyên.
5. ⏸ **8 lệnh FCL v2 đã Status=6 (Đã chốt) trước ngày fix, mất cờ Tránh trạm không khôi phục được** (tạo 09-07/09-08, TRƯỚC ngày fix 09-10 nên 2 script reset ở trên không đụng tới — reset chỉ xử lý Status=3/5). Danh sách gốc: FCL-VT260907/0009, /0010, /0019, /0035, /0068, /0093, FCL-VT260908/0010, /0060 (5 lái xe khác nhau, không riêng 1 người). Không có snapshot lịch sử để biết trạm nào thực sự đã tick trước khi bị xóa → không tự suy ra để sửa tay được.
   - ✅ **3/8 đã xử lý** (`FCL-VT260907/0009`, `/0010`, `/0068`) — anh chạy `Fix_FCL_Reset3ChotXongLoiIsPassed_ToStatus2_20260912.sql` với `@Commit=1`, verify DB 2026-09-14: cả 3 đã về **Status=2**, `ClosingBy`/`ClosingDate=NULL`, log `Tbl_DispatchOrderFCLStatusLog` có dòng `ActionType=7, ToStatus=2, CreatedDate 2026-09-14 11:06:25` ghi rõ lý do reset. IsPassed vẫn 0/còn (đúng — đang chờ lái xe/điều vận nhập lại qua vòng Nhận lệnh→Duyệt B1→Chốt mới).
   - ⏸ **5/8 còn lại CHỜ XỬ LÝ SAU** (`/0019`, `/0035`, `/0093`, `FCL-VT260908/0010`, `/0060`) — chưa hỏi lái xe, chưa quyết sửa tay hay chấp nhận mất.

## ✅ FCL — rà soát Từ chối B1/Từ chối chốt cũ vs mới — XÁC NHẬN ĐÃ ĐÚNG, KHÔNG SỬA GÌ (2026-09-08)
Anh yêu cầu rà lại workflow Từ chối B1/Từ chối chốt của lệnh FCL. Phát hiện bug thật ở SP CŨ `SP_DispatchOrderFCL_UpdateState` (Từ chối chốt ở status=5 trả sai về 2 thay vì 3 — xem chi tiết done.md) và đã soạn sẵn `ALTER PROCEDURE` fix. Anh chốt lại phạm vi: **CHỈ giới hạn ở lệnh FCL MỚI (`SP_DispatchOrderFCL_ChangeStatus`) — KHÔNG đụng SP cũ `UpdateState`.** Đã xác nhận `SP_DispatchOrderFCL_ChangeStatus` (đọc live definition qua `OBJECT_DEFINITION`) vốn ĐÃ ĐÚNG sẵn (Từ chối B1: 3→2, Từ chối chốt: 5→3) từ đầu → **không cần sửa SQL/BE/FE gì cả**. File `Migration_FCL_Legacy_UpdateState_RejectClosing_Fix_20260908.sql` đã soạn rồi đã XÓA theo đúng quyết định này (bug ở SP cũ vẫn còn nguyên, chấp nhận không đụng theo nguyên tắc KHÔNG sửa SP cũ).
- Không còn việc tồn đọng.

## ▶ FCL v2 — Vé ETC ngoài kế hoạch (trừ lương lái xe) — SQL soạn xong, BE+FE build 0 lỗi mới, CHỜ anh chạy SQL + deploy + test (2026-09-08) — chi tiết done.md
Gắn thẳng vào lệnh FCL v2 (không tách module riêng): bảng mới `DispatchOrderFCLEtcPenalty` + 4 SP + 3 endpoint BE + bảng mới trong modal-dispatch-order-fcl-v2 (dưới bảng ETC hiện có), KHÔNG cộng vào Tổng ETC, khóa theo `postB1Locked`.
1. ⬜ Anh review + chạy `NewAPI/migrations/Migration_DispatchOrderFCL_EtcPenalty_20260908.sql` (login delta.erp).
2. ⬜ Tắt API → `dotnet build`/publish + `ng build` deploy FE.
3. ⬜ Test E2E: mở lệnh FCL v2 đã có refNo → "Thêm dòng" → chọn trạm phụ + nhập ngày giờ/số tiền/ghi chú → Lưu → tải lại lệnh còn đúng dòng, Tổng ETC không đổi; sau Duyệt B1 → không còn nút Thêm/Lưu/Xóa; tick "Đã trừ lương" + Lưu → set đúng ngày.

## ✅ FCL v2 — Admin không thấy nút "CHỐT LỆNH" — ĐÃ CHẠY SQL FIX, CHỜ test (2026-09-12)
Anh hỏi nút "CHỐT LỆNH" hiện theo quyền gì → rà `SP_DispatchOrderFcl_GetByRefNoWithTO`: `CanCloseFcl = CASE WHEN @HasClosingClaim=1 THEN ISNULL(sc.ScopeOk,0) ELSE 0 END` — **thiếu nhánh bypass cho Admin** (khác với `SP_DispatchOrderFCL_GetAll` đã đúng có `@IsAdmin=1 OR ...`). Nghĩa là kể cả tài khoản Admin cũng bị chặn theo phạm vi KH (`Tbl_FclClosingScope`) khi mở modal xem chi tiết 1 lệnh.
- ✅ `Migration_FCL_CanCloseFcl_AdminBypass_20260912.sql` — `ALTER PROCEDURE SP_DispatchOrderFcl_GetByRefNoWithTO`, chỉ đổi đúng biểu thức `CanCloseFcl` thành `CASE WHEN @HasClosingClaim=1 AND (@IsAdmin=1 OR ISNULL(sc.ScopeOk,0)=1) THEN 1 ELSE 0 END` (khớp công thức đã đúng ở `GetAll`), giữ nguyên 147 dòng còn lại của SP. **Anh đã chạy** (verify: SP `modify_date 2026-09-13 15:47:46`, definition có đúng công thức mới).
- Điều tra thêm theo yêu cầu anh (tài khoản `trang.nguyen` báo không thấy nút dù không phải Admin): quyền/phạm vi của `trang.nguyen` trong `Tbl_FclClosingScope` đã kiểm đúng (rộng nhất, `CustomerId IS NULL`="chốt tất cả"). Lệnh ví dụ `FCL-VT260911/0049` chỉ đạt Status=5 (đủ điều kiện) lúc 10:45:40 — khả năng cao chị kiểm tra TRƯỚC thời điểm đó, chưa xác nhận là bug hệ thống. **Chưa có phản hồi xác nhận từ anh** — nếu vẫn còn báo thiếu nút sau khi SQL đã chạy + đăng nhập lại thì cần điều tra tiếp.
⬜ Test lại: Admin mở modal 1 lệnh KHÁCH ngoài phạm vi cấp cho tài khoản khác → vẫn thấy nút CHỐT LỆNH. Hỏi lại `trang.nguyen` có còn thiếu nút không sau khi SQL đã chạy.

## ⚠ TRÙNG FunctionCode F047 — dGas3 đã CHIẾM F047, "Phân ca điều vận" (paused) phải đổi mã khác (2026-09-13)
`Migration_FuelDgas3_F047_Grant_20260911.sql` đã CHẠY, tạo `Functions.Id='F047'` = "Theo dõi tích hợp dGas3" (verify DB 2026-09-14: **F047 đã tồn tại**, đây là dòng DUY NHẤT dùng mã này). Mục F044-PHẦN-1 (Lịch đặc biệt + Phân ca điều vận, xem section "⏸ F044 PHẦN 1" bên dưới, đang HOÃN) từng dự tính dùng **F047** cho "Phân ca điều vận" nhưng **CHƯA soạn grant SQL** — chưa từng chạy nên không có xung đột DB thật, chỉ là trùng dự định. Lưu ý: `project_advance_payment_redesign` cũng có ý định dùng **F048** cho gia hạn TƯ (`Tbl_AdvanceExtension`).
- **Khi mở lại "Phân ca điều vận"**: đổi mã dự kiến từ F047 → **F048 hoặc F049** (F048 hiện cũng đang có 1 dự định khác từ advance-payment — ai code trước lấy F048, người sau lấy F049 để tránh trùng tiếp). Danh sách `F0xx` đã dùng trong DB (2026-09-14): F001-F008, F010-F012, F014-F022, F024-F027, F030-F033, F035-F047 (F009/F013/F023/F028/F029/F034 KHÔNG dùng, có thể tái chọn nếu muốn liền mạch).

## ★★ Tích hợp dGas3/TransportERP thay IGAS (toàn bộ quản lý dầu) — KẾ HOẠCH DUYỆT + SQL ĐÃ SOẠN, CHỜ ANH REVIEW + CHẠY (2026-09-07, CHƯA CODE BE/FE)
Đối tác cung cấp `tai-lieu-ket-noi-delta-erp-transport-order-dgas3.docx` (`NewAPI/`) — thay IGAS bằng tích hợp 2 chiều với TransportERP/dGas3. Anh chốt scope RỘNG: bỏ hẳn toàn bộ quản lý dầu nội bộ (Tạm ứng/Cấp dầu chung/Cấp dầu theo lệnh/Mua dầu ngoài/Chốt dầu tháng F039), không chỉ "cấp dầu theo lệnh". DeltaERP chỉ còn: gửi nhu cầu (§2, khi 1 trong 4 nguồn lệnh chốt) + nhận kết quả (§3, webhook MỚI) + API tra cứu lại theo DriverId+khoảng ngày (§4, đối tác tự gọi khi cần đồng bộ lại). Cắt hẳn IGAS 1 lần, không chạy song song. Chi tiết đầy đủ + kiến trúc bảng/SP/trigger/retry: memory `project_dgas3_fuel_integration` + kế hoạch [NewAPI/docs/dgas3-fuel-integration-plan.md](../../../NewAPI/docs/dgas3-fuel-integration-plan.md).
- **Đã chốt**: 4 nguồn lệnh (`DispatchOrder` cũ/`DispatchOrderAdditionalFee`/`DispatchOrderFCL` legacy/`DispatchOrderFCL` v2 `Status=6`) · `eligibleFuelLiters` = định mức vận hành + dầu máy phát gộp 1 số · field `driverCode` trong payload = **`Employee.EmployeeCode`** (mã NV chuỗi vd "NV001" — ĐỔI 2026-09-15, KHÔNG còn là `DriverId` nội bộ như chốt cũ 2026-09-04; AdditionalFee lấy driverId/employeeCode từ lệnh cha qua `DispatchOrderRefNo`) · 3 bảng mới song song (`Tbl_FuelDgas3Outbound`/`Completion`/`CompletionDetail`, không đụng bảng cũ) · tra ngược 2 chiều lệnh↔phiếu qua chuỗi Completion→CompletionDetail→Outbound→bảng nguồn (giới hạn đã biết: số lít thực đổ chỉ có ở mức TỔNG theo phiếu, không tách riêng theo từng lệnh vì payload đối tác không chia nhỏ).
1. ✅ Kế hoạch duyệt (2026-09-07). ✅ SQL đã chạy: `NewAPI/migrations/Migration_FuelDgas3_Integration_20260907.sql` — 3 bảng (`Tbl_FuelDgas3Outbound`/`Completion`/`CompletionDetail`) + 1 TVP `TypeFuelDgas3CompletionDetail` + 7 SP. 100% ADDITIVE, không đụng object cũ.
2. ✅ `Migration_FuelDgas3_F047_Grant_20260911.sql` đã chạy — Function F047 "Theo dõi tích hợp dGas3" + ActionInFunctions (VIEW/UPDATE) + Permissions Admin.
3. ✅ Đợt 1 BE (2026-09-13, build 0 lỗi, ĐÃ COMMIT+PUSH repo NewAPI `127352e` 2026-09-15): model/repo (`FuelDgas3Outbound`/`Completion`) + adapter HttpClient `IDgas3ApiClient`/`Dgas3ApiClient` gọi §2 + `FuelDgas3MonitorController` (JWT, gate F047, `GetPaging`+`Resend`). `appsettings.json` thêm `Dgas3BaseUrl`/`Dgas3ApiKey` (outbound, điền sau khi có từ đối tác). ✅ `Migration_FuelDgas3_GetById_20260913.sql` đã chạy (SP additive `SP_FuelDgas3Outbound_GetById` cho nút "Gửi lại" với dòng Failed-NoRetry).
6. ✅ Test tay §2 với sandbox dev đối tác (2026-09-14) qua Scalar `https://api-dev-erp.innvie.vn` (spec thật ở `/openapi/v1.json`, path `/scalar/...` chỉ là SPA shell không dùng được). Phát hiện + fix 2 bug trong `Dgas3ApiClient.cs` so với spec thật: (1) thiếu hẳn header `X-Tenant-Id` (required) — đã thêm, đọc từ `AppSettings:Dgas3TenantId` mới; (2) parse response sai vị trí — payload thật nằm trong `data.{transportOrderId,transportOrderCode,outcome}`, không phải root — đã sửa `ResponseEnvelopeDto`. Auth xác nhận đúng là header `X-API-Key` (không phải `Authorization: Bearer` như security scheme khai trong spec — thử Bearer bị 401, đổi qua X-API-Key thông ngay). Đã điền tạm `appsettings.json`: `Dgas3ApiKey=sk-transport-erp-abc` (đối tác cho để test), `Dgas3TenantId=362387869790208` (giá trị "default" trong spec — **CHƯA xác nhận có phải Tenant ID cố định của Delta hay chỉ mẫu**). Build 0 lỗi.
   - Test full payload thật (`VT2609/2215`, driver `45` = DriverId nội bộ, biển `29C-522.94`, `23.10` lít) → 404 `Dispatch.TransportOrderCompletion.ReferenceNotFound`. Lúc đó nghi do driver/xe chưa seed bên tenant dev.
   - **Giải xong 2026-09-15**: nghi ngờ trên SAI — nguyên nhân thật là gửi `driverCode` sai định dạng (`DriverId` số nội bộ thay vì mã NV). Đổi sang `driverCode="NV046"` (Employee.EmployeeCode, data thật) → **HTTP 200, outcome=created** ngay. Tenant ID `362387869790208` + driver/xe mẫu **đã có sẵn** bên tenant dev, không cần chờ đối tác seed thêm như dự đoán cũ. Xem chi tiết đổi driverCode ở mục 8 dưới.
   - §3/§4 (external, Api-Key **dùng chung `AppSettings:ApiKey`** với Innvie) KHÔNG còn là controller riêng — anh Cường chốt 2026-09-13 **gộp chung vào `GaragesController`** (`Controllers/CustomerCommunicate/GarageInnvie/`) làm 2 action `completions` (§3, path riêng của mình `api/Garages/completions` — KHÔNG theo path TransportERP đề xuất trong docx `/api/integrations/v1/transport-erp/dgas3-completions`) + `transport-order-completions/search` (§4, tự thêm, KHÔNG có trong docx). Đã xóa `Dgas3IntegrationController.cs`.
   - Đối chiếu docx `tai-lieu-ket-noi-delta-erp-transport-order-dgas3.docx` xác nhận: §2 outbound path `/api/dispatch/v1/integrations/delta-erp/transport-order-completions` (đã đúng từ đầu, giữ nguyên vì đây là path CỦA ĐỐI TÁC, mình phải gọi đúng). Docx CHỈ có §1-§3, không có §4 — mục search là tự thêm nội bộ.
   - Quyết định 2026-09-13: `IdempotencyKey` lúc tạo dòng (Đợt 2) sinh `Guid.NewGuid()` bình thường, không cần compose theo format riêng; giữ nguyên khi "Gửi lại".
4. ✅ 3/4 hàm "gửi khi chốt" đã code (2026-09-13, build 0 lỗi) — 1/4 (DispatchOrder cũ) đã cắm PILOT ở mục 8, 3 còn lại vẫn chỉ gọi tay/test được:
   - `IDgas3FclSyncService.SyncFclClosedAsync(refNo, isLegacy)` — SourceType 3+4 (FCL legacy/v2, dùng chung vì cùng gọi `SP_DispatchOrderFCL_Chotdau`). Công thức: `EligibleFuelLiters = Tongdau + GeneratorFuelAmount`.
   - `IDgas3DispatchOrderSyncService.SyncDispatchOrderClosedAsync(refNo)` — SourceType 1 (DispatchOrder cũ). Công thức xác minh từ `SP_DispatchOrder_UpdateState` (@Type=8/11): `EligibleFuelLiters = DispatchOrderFee.Quantity WHERE FeeId=666`. KHÔNG loại trừ thầu phụ (SP gốc không loại trừ ở nhánh này).
   - `IDgas3AdditionalFeeSyncService.SyncAdditionalFeeAcceptedAsync(refNo)` — SourceType 2 (AdditionalFee). Công thức xác minh từ `SP_DispatchOrderAdditionalFee_UpdateState` (@Status=3): `EligibleFuelLiters = DispatchOrderAdditionalFeeDetailed.Quantity WHERE FeeId=666`; CHỈ gửi khi `Type<>1` (không phải "người lập phiếu") và không phải thầu phụ (join `DispatchOrderRefNo` → `DispatchOrder` cha).
   - Cả 3 hàm: bỏ qua (Success=true, không tạo dòng) khi EligibleFuelLiters<=0 — giống đúng `IF @Fuel>0`/`IF @Tongdau>0` ở 3 SP gốc. Quy đổi giờ VN→UTC cố định -7h (không dựa TimeZoneInfo server).
5. Đợt 2: cắm 4 lời gọi trên vào đúng 4 điểm "chốt" thật (rà kỹ, tránh sót như bài học `WorkflowController.PromoteFromDraft` 2026-08-20) — bọc try/catch riêng, không rollback nghiệp vụ chốt nếu gọi dGas3 lỗi.
   - ✅ **PILOT 1/4 (2026-09-15)**: `DispatchOrderController.UpdateState` — gọi `SyncDispatchOrderClosedAsync` khi `Status=8`/`11`. Build 0 lỗi, ĐÃ COMMIT+PUSH (`127352e`). ⬜ CHỜ anh publish lại BE (tắt API cũ → build → chạy) rồi chốt thử 1 lệnh DispatchOrder cũ thật để xác nhận chạy đúng trên môi trường thật.
   - ⬜ 3/4 còn lại (FCL legacy, FCL v2, AdditionalFee) CHƯA cắm — chờ pilot trên OK rồi làm tiếp.
   - ⬜ Gỡ action test tạm `FuelDgas3MonitorController.TestSend` (gọi thẳng `IDgas3ApiClient`, không ghi DB — chỉ dùng để test tay 2026-09-15) khi Đợt 2 cắm xong hết 4 điểm.
   Đợt 3: FE màn theo dõi mới thay `modal-fuel-summary` (thêm filter SentStatus đúng lúc này, xem gotcha BValue/TValue) → ẩn menu module dầu cũ (giữ dữ liệu lịch sử) → test E2E 2 chiều với đối tác → go-live cắt hẳn IGAS.
5. ⬜ Việc cần chốt cùng đối tác (ngoài phạm vi quyết định nội bộ): tên header xác thực + path cuối cùng cho §3/§4, danh sách enum đầy đủ của `fulfillmentMethod`.
7. ✅ SP mới `SP_DriverFuel_GetByDateRange(@DriverId,@FromDate,@ToDate)` đã SOẠN, CHỜ CHẠY — `NewAPI/migrations/Migration_DriverFuel_GetByDateRange_20260914.sql`. Đọc TRỰC TIẾP 3 bảng nguồn (không qua `Tbl_FuelDgas3Outbound`, không phụ thuộc đã gửi dGas3 hay chưa), tái dùng công thức đã verify ở mục 4. Chốt với anh Cường 2026-09-14: KHÔNG loại Type=1/thầu phụ ở AdditionalFee lẫn DispatchOrder thường (lệnh thường vẫn có thầu phụ, xử lý dầu bình thường); thêm cột `LinkedOrderRefNo` (AdditionalFee → RefNo lệnh cha). 100% additive, không đụng object nào.
8. ✅ 2026-09-15: đổi `driverCode` gửi/nhận = `Employee.EmployeeCode` (không phải `DriverId`) — code xong, `Migration_FuelDgas3_DriverCode_20260915.sql` + `Migration_FuelDgas3_GetById_20260913.sql` **ĐÃ CHẠY**, BE **ĐÃ COMMIT+PUSH** repo NewAPI (`127352e`). Đã phát hiện + sửa luôn 2 chỗ trong `GaragesController` (§3 `Completions`, §4 `SearchTransportOrderCompletions`) đang `int.TryParse(driverCode)` — cùng lỗi với quyết định cũ.
   - ✅ Test thật qua sandbox dev Innvie: `driverCode="NV046"` → HTTP 200 `outcome=created` (xem mục 3 ở trên).
   - ✅ Pilot Đợt 2 (1/4 điểm, DispatchOrder cũ) cắm cùng lúc — xem mục 5.
   - ⬜ CHỜ: anh publish lại BE (tắt API cũ → build/deploy → chạy) để pilot có hiệu lực trên môi trường thật. Chi tiết: `done.md` mục "dGas3 — đổi driverCode...".
9. ⚠ **2026-09-19 — XÁC NHẬN pilot CHƯA chạy trên server thật**: anh hỏi "sao chưa thấy lệnh nào chốt". Điều tra (read-only): `Tbl_FuelDgas3Outbound` = 0 dòng, nhưng `DispatchOrder` có **930 lệnh** `Status IN (6,7)` với `ClosingDate >= 2026-09-15` (ngày pilot commit), gần nhất tối 2026-09-18. Làm rõ luôn 1 điểm dễ nhầm: `@Type` truyền vào `SP_DispatchOrder_UpdateState` là **mã HÀNH ĐỘNG** (0-11, controller check `Status==8||11`), SP tự map nội bộ sang cột `Status` THẬT khác (`@Type=8→Status=6`, `@Type=11→Status=7`) — không phải bug, chỉ là 2 khái niệm trùng tên "Status". Kết luận: 930 lệnh chốt thật đã chạy qua bản BE CŨ (chưa có hook gọi `SyncDispatchOrderClosedAsync`) vì đúng bước "⬜ CHỜ publish lại BE" ở trên vẫn chưa làm — server hiện tại vẫn là build trước `127352e`. ⬜ CHỜ anh tắt API cũ → build/deploy → chạy lại; 930 lệnh đã chốt TRƯỚC lúc đó sẽ KHÔNG tự bù (pilot chỉ bắt sự kiện tại thời điểm chốt, chưa có job quét ngược) — cần script riêng nếu muốn gửi bù, CHƯA LÀM.
10. ⚠ **2026-09-21 — anh đã deploy nhưng `Tbl_FuelDgas3Outbound` VẪN 0 dòng → tìm ra BUG, ĐÃ SỬA BE, CHỜ deploy lại**: SP `SP_FuelDgas3Outbound_Create` và `SP_FuelDgas3Completion_Create` khai báo `@Id INT OUTPUT` KHÔNG có default, còn 2 repo không truyền `@Id` → SQL Server báo "expects parameter '@Id', which was not supplied" (đã dựng lại đúng lỗi bằng proc tạm tempdb), lỗi bị `catch {}` ở `DispatchOrderController.UpdateState` nuốt nên chốt lệnh vẫn thành công còn bảng trống. Không hỏng dữ liệu, dGas3 chưa nhận gì. **Fix BE-only** (không đụng SP): thêm `p.Add("@Id", dbType: Int32, direction: Output)` vào `FuelDgas3OutboundRepository.CreateAsync` + `FuelDgas3CompletionRepository.CreateAsync`; compile sạch (2 lỗi còn lại chỉ là VS/IIS Express giữ khóa DLL). Rà 7 SP dGas3 còn lại: không SP nào khác thiếu tham số bắt buộc.
   - ⬜ Tắt API → `dotnet publish`/deploy lại → chốt thử 1 lệnh vận chuyển CŨ (`DispatchOrder`) → xem `Tbl_FuelDgas3Outbound` / màn F047. Các lệnh chốt từ lúc deploy tới giờ KHÔNG có dòng outbound (không tự bù) — cần chốt lại hoặc script gửi bù.
   - ⚠ Chiều dGas3→ERP (§3 `Completions`) cũng dùng `SP_FuelDgas3Completion_Create` nên cùng bị lỗi trước bản sửa này; theo tài liệu đối tác họ tự gửi lại khi 5xx.
   - ⚠ Hook vẫn CHỈ cắm 1/4 điểm (DispatchOrder cũ). Lệnh **FCL (cũ + v2) chốt sáng 2026-09-21 (10:29–10:55, `Status=6`) và AdditionalFee chưa có hook** ⇒ chưa gửi dGas3 dù đã chốt.

## ▶ SP_Report01 (BC01) tối ưu tốc độ + bản cho site nháp bỏ userId — SQL, ĐANG A/B TEST (2026-09-07)
`SP_Report01` (báo cáo doanh thu/chi phí theo lô) chậm ~12s. Dựng `SP_Report01_V2` **song song** để A/B test — kết quả PHẢI identical, chỉ nhanh hơn. KHÔNG đụng `SP_Report01`.
- **`Migration_Report01_V2_20260907.sql`** — tạo `dbo.SP_Report01_V2` (signature y hệt V1) + 2 INDEX ADDITIVE (`IX_Workflow_ShipmentId` trên `Workflow`, `IX_DispatchOrderDetailed_WorkflowId` trên `DispatchOrderDetailed`, đều `IF NOT EXISTS`; ⚠ build khóa ghi ~2-3s → chạy giờ thấp tải). ~11 tối ưu "chứng minh được là tương đương": #tbC table-var→temp, bỏ copy biến, #tmpDebit chỉ 3 cột + lọc #sids, thêm #sids, CAST(MAX)→(50)/(10), NOCOUNT, bỏ WITH RECOMPILE proc-level. **Phase B**: #tb6 bỏ view `V_DispatchOrderFCLFee` → #fclCnt/#fclDet/#fclFee join base table (16→0.5 CPU-giây). **Phase A**: #tb3 bỏ view `V_DispatchOrderFee` → #doSpine/#doFee dẫn từ #sids (15→~1 CPU-giây). Đo thực tế: 12s → **6s**.
- **`Report01_V2_ABTest_20260907.sql`** — KHÔNG deploy, chạy tay SSMS: INSERT..EXEC #a/#b, EXCEPT 2 chiều (kỳ vọng 0), tổng tiền theo nhóm N, mục 6 tách lệch theo N.
**A/B test V2 (2026-09-07): anh đã chạy 2 bộ — `bac.vu` (auth 0, nhánh tất-cả-KH) + `anh.phuong` (`c4c53d5d-9659-4feb-8e00-a393d9c5ec21`, auth 3, nhánh `PermissionCS`) → EXCEPT = 0 hai chiều, tổng tiền khớp từng số lẻ.** Anh chốt: V2 "ổn rồi", **THAY BE V2 SAU**.
- **KHÔNG làm SP_Report01_Draft riêng** (anh chốt 2026-09-07). Thay vào đó: `SP_Report01_V2` thêm `@UserId UNIQUEIDENTIFIER = NULL`; khi `@UserId IS NULL` (site nháp không truyền) → `@quyen = 0` → `#tbC` = TẤT CẢ KH (đúng nhánh đã A/B test với user auth 0). BE thường vẫn truyền `@UserId` → KHÔNG đổi hành vi. File `Migration_Report01_V2_20260907.sql` đã cập nhật (header item 12 + signature + khối `#tbC`). File `Migration_Report01_Draft_*.sql` đã XÓA.
1. ⬜ (chưa gấp) Anh chạy thêm bộ @CustomerId + @KeyWord của `Report01_V2_ABTest_20260907.sql` cho đủ.
2. ⬜ Anh chạy lại `Migration_Report01_V2_20260907.sql` (bản có `@UserId = NULL`). Kiểm nhanh: `EXEC dbo.SP_Report01_V2 NULL,1,99999,NULL,4,'2026-06-01','2026-06-30',0` (bỏ @UserId) → phải ra = khi truyền user auth 0.
3. ⬜ (SAU, khi anh muốn) đổi BE `ReportsController.GetBC01` (dòng ~566) `"SP_Report01"` → `"SP_Report01_V2"` + deploy API.
4. ✅ BE cho site nháp ĐÃ CODE (build 0 lỗi, chờ deploy): `ReportsController.GetBC01Draft` — `[HttpPost("get-report-01-draft")]`, KHÔNG `[ClaimRequirement]`, khóa cứng `aud=draft` (`User.FindAll("aud").Any(c=>c.Value==_configuration["Draft:Audience"]??"draft")` → không thì `Forbid()`), gọi `SP_Report01_V2` KHÔNG Add `@UserId`, params BranchId/FromDate/ToDate/CustomerId/KeyWord/TValue(`@DateType`), trả `PagedResult<ReportViewModel>`. Constructor thêm `IConfiguration`. `appsettings.json` `Draft:ReadAllowlist` thêm `/api/reports/get-report-01-draft`. ⚠ Lưu ý: `DraftAudienceGuardFilter` hiện ĐANG TẮT (Program.cs dòng ~86, tạm gỡ từ 2026-06-02) → lớp bảo vệ thực tế lúc này CHỈ là check `aud=draft` inline. ⬜ Deploy API (tắt API → build → publish).
5. ⬜ (Phase 4 roadmap site nháp) DraftAPI proxy đọc + draft-web màn xem BC01 read-only. Cân nhắc cap dòng/rate-limit scope nháp.
- ⚠ Endpoint draft gọi V2 không userId → site nháp xem doanh thu/chi phí MỌI KH trong chi nhánh (anh Cường đã chốt).

## ▶ FCL — lệnh CŨ = luôn thầu phụ / lệnh MỚI v2 = luôn xe nhà — FE-only, tsc 0 lỗi mới, CHỜ ng build + deploy + test (2026-09-03) — chi tiết done.md
Bỏ checkbox "Xe thuê ngoài" ở 2 modal FCL; phân loại cứng theo màn. Nút ở `shipping-task-opman`: "Lập lệnh thầu phụ" (modal cũ, ép `isSubcontractors=true` khi add + bắt chọn Nhà cung cấp) / "Lập lệnh xe nhà" (modal v2, `isSubcontractors=false`). Loại Cont ở v2 chuyển xuống cùng hàng "Tổng dầu lệnh". KHÔNG đụng BE/SP.
1. ⬜ `ng build` + deploy FE.
2. ⬜ Test E2E: từ `shipping-task-opman` 2 nút đúng tên; "Lập lệnh thầu phụ" → modal cũ không checkbox, chưa chọn Nhà cung cấp → chặn lưu + báo lỗi rõ; "Lập lệnh xe nhà" → modal v2 không checkbox, mặc định xe nhà, hàng Loại Cont nằm bên phải hàng Tổng dầu lệnh, không lơ lửng. Mở lại lệnh FCL cũ dạng xe nhà (isSub=0) → xem/sửa bình thường.

## ▶ FCL v2 — thêm trạm thu phí THỦ CÔNG theo cung — FE-only, ✅ ĐÃ ng build + DEPLOY (2026-09-03), CHỜ TEST (2026-08-24) — chi tiết done.md
1. ⬜ Test E2E: thêm trạm tay vào 1 cung của lệnh MỚI (chưa lưu) → lên đúng bảng ETC, màu tím; Lưu → mở lại (`edit()`) → thêm tiếp 1 trạm tay khác vào CÙNG cung đó → không bị nhân đôi các trạm cũ; sửa tay số tiền 1 trạm (auto hoặc tay) → bảng ETC tổng cập nhật ngay; xóa 1 trạm ở khối theo cung → dòng tương ứng ở bảng ETC tổng cũng mất; bấm "Tính lại lộ trình" cho cung có trạm tay → trạm tay bị xóa theo (đúng ý đã chốt).
2. ⚠ Biết trước: `isManual` không lưu DB → sau Lưu + mở lại lệnh, màu phân biệt trạm tay/Vietmap sẽ MẤT (số tiền vẫn đúng).

## ✖ ĐÃ THAY 2026-10-02 (xem section đầu file) — FCL v2 — khóa sửa lệnh: quay về "sửa tự do tới trước Duyệt B1" — FE+BE, ĐÃ DEPLOY (2026-09-03) — chi tiết memory `project_fcl_route_lock_policy` + done.md
1. ⬜ Test E2E: sửa xe/lái xe/route ở status 1-2 → Lưu → tải lại còn đúng giá trị mới; từ status 3 trở đi (đã Duyệt B1) → mọi thứ khóa lại như cũ (không bị BE âm thầm ghi đè lẫn không sửa được ở FE).

## ▶ Đọc số container AI (Gemini) — ĐÃ FIX + TEST OK (anh xác nhận 2026-08-22, mediaResolution HIGH), CHỜ chọn nơi gắn chính thức
BE (`extract-container`, tự kiểm check-digit ISO 6346, `mediaResolution HIGH`) + FE component dùng chung `modal-doc-container` — chi tiết done.md. Đã test thật OK: đọc đúng đủ 11 ký tự `IAAU2704620`. Hiện đang là nút pilot (`*ngIf="adminPermission"` trong toolbar `dispatch-order-fcl-new`, chỉ toast kết quả, chưa gắn field nào).
1. ⬜ Anh quyết định nơi gắn chính thức (field/màn cụ thể cần điền "Số container") → wire `SelectItem` vào đúng field, có thể gỡ nút pilot đi.
2. ⬜ (Tùy chọn, không gấp) theo dõi số token thực tế hiển thị ở footer modal qua vài lần dùng — nếu cao bất thường thì cân nhắc giới hạn còn 3-4 ảnh/lần thay vì 6.

## ✅ FCL — Phân quyền CHỐT LỆNH theo KH — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-21) — chi tiết done.md
SQL `Migration_FCL_ClosingScope_ByCustomer_20260820.sql` đã chạy, BE/FE đã deploy (gồm cả 3 fix UI modal Phân quyền), anh đã test xong. Không còn việc tồn đọng.

## ✅ WorkflowController.PromoteFromDraft bị bỏ sót khi fix double-data → đã tạo TRÙNG ~167 Job thật sáng 2026-08-20 — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-21)
Sáng 2026-08-20 sau khi anh chạy SQL `Migration_DraftSite_PromoteClaim_20260819.sql`, phát hiện `WorkflowController.PromoteFromDraft` (duyệt Job — KHÁC tên `AddFromDraft` nên bị bỏ sót lúc rà 4 controller hôm 2026-08-19) vẫn dùng luồng cũ, không gọi `ClaimPromote` → Job thật vẫn tạo được nhưng draft không bao giờ chuyển `Promoted` → không biến mất khỏi list → anh bấm lại nhiều lần → tạo trùng. Đã kiểm tra DB (chỉ SELECT): **25 JobId bị trùng, ~167 dòng `dbo.Workflow` (IsMainJob=1) thừa**, riêng `SSG26081203000001` bị trùng 64 lần, tất cả từ 1 người dùng bấm lại liên tục. Đã sửa `WorkflowController.PromoteFromDraft` theo đúng khuôn Claim/Release — build 0 lỗi — commit `c752b45` (NewAPI).
1. ✅ Đã deploy (tắt API/build/publish) — hết nguy cơ tạo trùng tiếp.
2. ✅ Test lại "Duyệt nhiều" Job — biến mất khỏi list đúng, không tạo trùng nữa (anh xác nhận 2026-08-21).
3. ⬜ Dọn 167 dòng trùng cũ: anh vẫn chọn TẠM CHƯA — script đã soạn sẵn `Migration_DraftSite_Job_Duplicate_Cleanup_20260820.sql` (đã commit `bbf3d3e` NewAPI), chờ anh review + chạy khi tiện.

## ✅ Fix double dữ liệu khi Duyệt nháp ERP (race condition) — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-21) — 2026-08-19
Anh phát hiện: duyệt nháp (Lô hàng/Payment/Debit/ShippingTask) qua ERP đôi khi bị tạo trùng bản ghi thật, đặc biệt lộ rõ lúc "Duyệt nhiều" (bulk). Nguyên nhân: `AddFromDraft` ở 4 controller làm 3 bước KHÔNG nguyên tử (đọc Status → tạo bản ghi thật → ghi ngược Promoted) → 2 request cùng nháp gần như đồng thời đều lọt qua guard → double ERP. Đã fix bằng claim nguyên tử (trạng thái trung gian `Promoting`) — xem chi tiết done.md.
1. ✅ Đã chạy `Migration_DraftSite_PromoteClaim_20260819.sql`.
2. ✅ Đã tắt API → `dotnet build`/publish → chạy lại.
3. ✅ Test 2 tab/2 tài khoản cùng duyệt 1 dòng nháp gần như đồng thời → chỉ tạo 1 bản ghi thật, thao tác thua nhận thông báo đang/đã được duyệt bởi thao tác khác.
4. ✅ Test "Duyệt nhiều" bình thường (không có tab thứ 2) ở cả 3 màn (Lô hàng/Canon/ShippingTask CS) — chạy đúng như trước, không regression.
5. ✅ Test case tạo bản ghi thật LỖI giữa chừng → nháp trả về lại `Status='Draft'` (không kẹt ở `Promoting`), duyệt lại được bình thường.
- Không còn việc tồn đọng.

## ✅ Chốt dầu tháng — thêm nguồn "Mua dầu ngoài, tạm ứng" (ExternalOilPurchased) — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-21) — 2026-08-19 — chi tiết done.md
`SP_DriverFuelClosing_GetCandidates` trước đây thiếu nguồn dầu mua ngoài (bảng `ExternalOilPurchased`, nội bộ "MUA DAU NGOAI TIEN MAT") — dầu này tài xế đã được ghi nợ (`DriverFuelDebit`) khi Duyệt B2 nhưng chưa từng bị trừ vào phiếu chốt dầu tháng. Đã soạn `Migration_DriverFuelClosing_ExternalOilPurchased_20260819.sql` (3 SP: GetCandidates thêm Source=7, Create gộp Source 1+7 vào `@SupOper`, Approve thêm `IsFuelClosing=1` cho Source=7) + sửa FE `modal-vehicle-fuel-closing.component.ts/.html` (sourceLabel, recalcSummary, tab hiển thị source 7).
1. ✅ Đã chạy `Migration_DriverFuelClosing_ExternalOilPurchased_20260819.sql`.
2. ✅ Đã `ng build` + deploy FE.
3. ✅ Test OK: nhóm "Mua dầu ngoài — tạm ứng (A)" hiện đúng, số lít trừ đúng vào Cấp Vận hành, Duyệt xong phiếu nguồn set `IsFuelClosing=1` (anh xác nhận 2026-08-21). Không còn việc tồn đọng.

## ✅ HTTP Response Compression (gzip/brotli) toàn API — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-21) — 2026-08-18 — chi tiết done.md
`Program.cs` (NewAPI) đã thêm `AddResponseCompression`/`UseResponseCompression` (Brotli+Gzip, `EnableForHttps=true`, MIME `application/json`). Đo thực tế 50k dòng `Shipment` thật: giảm 94-97% dung lượng JSON. Không đụng SQL/FE (web lẫn app Flutter đều tự động hưởng lợi qua HTTP content-negotiation, không cần đổi code client).
1. ✅ Đã tắt API → `dotnet build`/publish → chạy lại.
2. ✅ Test OK: DevTools web xác nhận header `Content-Encoding` + giảm kích thước response.
3. ✅ Test OK: app Flutter gọi API bình thường, đọc dữ liệu đúng.
4. ✅ Test OK: Innvie/EUP (Api-Key, không JWT) vẫn chạy bình thường. Không còn việc tồn đọng.

## ▶ Fix bug chốt phiếu cấp dầu IGAS khi S/L thực tế = 0 — FE-only, ✅ ĐÃ ng build + DEPLOY (anh xác nhận 2026-08-18), CHỜ TEST (2026-08-15) — chi tiết done.md
`chotPhieu()` ở `modal-driver-fuel-approval` + `modal-fuel-summary` trước đây chặn im lặng khi nhập 0 lít (trường hợp xuất phiếu nhưng lái xe không đổ). Đã sửa cho phép 0 hợp lệ + bỏ bắt buộc thời gian đổ.
1. ⬜ Test: xuất phiếu IGAS → không đổ, nhập S/L thực tế=0, để trống thời gian đổ → bấm Chốt dữ liệu → chốt được; để trống S/L thực tế → báo lỗi rõ thay vì im lặng.

## ▶ FCL v2 — Duyệt B1 gate + khóa toàn bộ sau B1 (postB1Locked) — FE-only, ✅ ĐÃ ng build + DEPLOY (anh xác nhận 2026-08-18), CHỜ TEST (2026-08-10) — chi tiết done.md
Chuyển gate "chặng cuối" từ Lưu sang Duyệt B1; khóa cứng dầu/phí/tóm tắt/ghi chú/route sau khi Duyệt B1 (status≥5) bất kể xem/sửa; tiện thể vá bug có sẵn (route list không check `routeConfirmed`).
1. ⬜ Test: tạo lệnh mới không cần chọn chặng cuối vẫn Lưu được; bấm Duyệt B1 khi chưa chọn chặng cuối → bị chặn (tooltip); sau khi Duyệt B1 → mở lại ở chế độ sửa vẫn không sửa/xóa/kéo-thả được dầu/phí/tóm tắt/ghi chú/điểm route/trạm ETC.
2. ⚠ Biết trước: gate chặng cuối ở Duyệt B1 gần như luôn pass khi mở lại lệnh đã lưu (`edit()` tự set `lastSegmentFinal=true`) — chỉ chặn thật nếu bấm Lưu mà chưa từng chọn chặng cuối.

## ⏸ FCL — Lệnh vận tải phụ (cắt mooc LG/Pantos/Canon) — KẾ HOẠCH TRIỂN KHAI XONG, PAUSE chờ anh báo bắt đầu (2026-08-10 → kế hoạch 2026-08-21, CHƯA CODE)
**Ý tưởng đã chốt**: lệnh phụ = một lệnh FCL ĐẦY ĐỦ y hệt lệnh chính về mọi mặt kỹ thuật (route Vietmap đầy đủ/km/ETC riêng/chi phí riêng/dầu riêng/workflow Duyệt B1→Chốt riêng, số liệu độc lập không cộng dồn) — chỉ khác 2 cột: `IsSubOrder BIT` (0=chính/1=phụ) + `ParentRefNo NVARCHAR(50)` (RefNo lệnh cha). Hiện chung trong list `dispatch-order-fcl-new` (badge/filter phân biệt), vẫn tạo qua `CreateWithTO`. Chi tiết đầy đủ ở memory `project_fcl_sub_order.md`.

**Kế hoạch 4 giai đoạn (chưa làm, đúng thứ tự SQL trình duyệt → BE → FE → test):**
1. **SQL** (soạn 1 file trình anh duyệt trước, KHÔNG tự chạy): (a) `ALTER TABLE DispatchOrderFCL ADD IsSubOrder BIT NOT NULL DEFAULT 0, ParentRefNo NVARCHAR(50) NULL` + index lọc theo `ParentRefNo`; (b) `SP_DispatchOrderFCL_GetAll` — thêm 2 cột vào SELECT (cả 2 nhánh có/không keyword); (c) `SP_DispatchOrderFcl_GetByRefNoWithTO` — thêm 2 cột vào result set 1; (d) `SP_DispatchOrderFCL_CreateWithTO` — thêm `@IsSubOrder`/`@ParentRefNo`, validate `ParentRefNo` tồn tại + `IsLegacy=0` + không tự trỏ chính nó khi `IsSubOrder=1`; (e) `SP_DispatchOrderFCL_UpdateWithTO` — thêm 2 param, khóa không cho đổi loại/cha sau khi đã tạo (giống các field khóa sau refNo khác).
2. **BE**: model `DispatchOrderFCL` +2 field; `DispatchOrderFCLRepository.AddFclWithTOCommonParams` +2 param; `GetAllAsync`/`GetByRefNoWithTOAsync` map 2 cột mới vào ViewModel.
3. **FE**: model +2 field; list `dispatch-order-fcl-new` thêm badge "Chính"/"Phụ #n" + filter theo loại; modal tạo/sửa hiện `ParentRefNo` (readonly sau khi tạo) khi là lệnh phụ.
   - ⚠ **CHƯA CHỐT**: điểm bắt đầu tạo lệnh phụ (nút đặt ở đâu — trong modal lệnh chính hay chọn lệnh cha từ list) — anh xin tạm dừng câu này, quay lại khi có thêm thông tin. **Phải chốt trước khi code Phase 3.**
4. **Test E2E**: tạo lệnh phụ từ lệnh chính → số liệu độc lập không cộng dồn; workflow Duyệt B1/Chốt lệnh phụ tách biệt lệnh chính; list hiện đúng badge + filter theo loại.
- ⬜ Không làm gì thêm (kể cả SQL nháp) cho tới khi anh chủ động yêu cầu bắt đầu.

## ✅ FCL v2 "Check EUP" + FCL legacy "Lịch sử lệnh" + EupfinController — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-07)
Chi tiết đầy đủ ở done.md. Không còn việc tồn đọng — chỉ 1 ghi chú nhỏ không chặn: nhánh CÓ keyword của `SP_DispatchOrderFCL_GetAll` vẫn thiếu `StartedDate/FinishedDate` (mất nút Check EUP ở list khi lọc từ khóa, modal không ảnh hưởng), anh bổ sung khi rảnh.

## ▶ Shipment: trường phân biệt loại hình KH `ShipmentFormType` — CHỐT THIẾT KẾ, anh tự làm tối/cuối tuần (2026-08-05, CHƯA CODE)
**Vấn đề**: Lô thường & Canon **dùng chung bảng `Shipment`**, mỗi loại KH map field khác nhau + hiển thị khác, NHƯNG **không có trường phân biệt**. Hiện dò Canon bằng `shipmentType===1176 && pallets>0` — SAI bản chất (`1176`=TR Inland Trucking generic, 154k lô; định nghĩa Canon thật của hệ thống = KH có trong `CanonRoad` AND `Pallets>0`, xem nhánh `@ShipmentType=0` trong `SP_Shipment_GetPagingNormal`).
**Chốt trường**: `Shipment.ShipmentFormType INT NOT NULL DEFAULT 0` — `0`=lô thường · `1`=Canon · `2,3…`=loại KH đặc thù mới (thêm feature = thêm 1 giá trị, KHÔNG đổi schema). KH **dùng chung** (1 KH có thể nhiều loại hình ⇒ profile ở Shipment, KHÔNG ở Customer). Độc lập với `JobCode` N01–N11 (làm sau nếu chuyển JobId mới). **Anh tự**: cập nhật CSDL + sửa SP + BE + truyền param FE (ERP + DraftWeb).

**Checklist (thứ tự an toàn: SQL → BE → deploy API → FE → backfill):**
1. **DB/SQL**: `ALTER TABLE Shipment ADD ShipmentFormType INT NOT NULL DEFAULT 0`; seed danh mục `OtherCategories Type='SHIPMENT_FORM_TYPE'` (`1=Canon`); **backfill** `UPDATE Shipment SET ShipmentFormType=1 WHERE Pallets>0 AND CustomerId IN (<KH Canon>)` — nguồn KH Canon: `SELECT DISTINCT CustomerId FROM CanonRoad WHERE Deleted=0 AND Status=1` (chuẩn hơn search tên; hiện = 576/589/726, ~74.131 lô); SP `CreateNew`/`UpdateNew` +param `@ShipmentFormType INT=0` (cuối signature, ghi vào INSERT/UPDATE); SP đọc `GetAll`/`GetPaging`/`GetPagingNormal` +`s.ShipmentFormType` vào SELECT + đổi nhánh Canon từ `@ShipmentType=0 AND Pallets>0` → `ShipmentFormType=1`.
2. **BE**: model `Shipment`+`ShipmentViewModel`(+DTO promote nháp) +field; `enum ShipmentFormType{Normal=0,Canon=1}`; repo `CreateNew`/`UpdateNew` truyền param; endpoint list Canon lọc `=1`.
3. **ERP FE**: `modal-job-canon` set `=1` / `modal-shipment` để `0`; `job-canon` list lọc `===1` (thay `1176`); `shipment-normal` list loại `===1`; model FE +field.
4. **DraftWeb+DraftAPI**: `ShipmentDraftPayload` +field; `canon-job-form` set `=1` / `shipment-form` `0`; **thay `isCanonPayload`** (helper phiên 2026-08-05) → `shipmentFormType===1` ở 2 list (canon-job-list/shipment-list); promote `AddFromDraft` map field.
- ⚠ Param SP mới đặt CUỐI + `=0` default (tránh "too many arguments"). Deploy FE Canon đồng nhịp, hoặc BE tự set 1 cho path Canon, để lô Canon mới không rớt về 0.

## ✅ FCL v2 — per-line fee (CreateFeeV2/UpdateFeeV2/DeleteFeeV2 + @SkipFeeMerge) — ĐÃ DEPLOY + TEST OK (anh xác nhận 2026-08-07)
Chi tiết đầy đủ ở done.md. SQL đã chạy, BE đã commit+publish, mobile đã đổi handler (multipart CreateFeeV2/UpdateFeeV2 kèm ảnh, DeleteFeeV2, driverUpdate skipFeeMerge=1), ảnh dòng phí vào đúng tab "Đính kèm hồ sơ" với JobId/Title. Không còn việc tồn đọng.
- ⚠ Biết trước, để sau: `DeleteFeeV2` chưa dọn `AttachFiles` mồ côi khi xóa dòng phí có ảnh (giống hạn chế cũ của POD).

## ★★ MỐC 2026-07-24 — SQL ĐÃ CHẠY HẾT + BE/FE ĐÃ DEPLOY HẾT
Anh xác nhận: **toàn bộ file `.sql` đang treo trong tài liệu này đã chạy** và **ERP API + ERP FE + draft-web + DraftAPI đã deploy xong**.
- **SQL verify read-only cùng ngày** (`sys.objects`/`sys.parameters`/`OBJECT_DEFINITION`): `SP_DriverFuelClosing_Update` (công thức `B+C−A`, query kiểm lệch = **0 dòng**) · `_GetPaging` (+`CreatedByName`) · `SP_DriverFuelApproval_Cancel` · `SP_DispatchOrderFCL_ChangeStatus` (+`@EmployeeId`) + `..._StatusLog_GetByRefNo` + bảng log · `SP_DispatchOrderFCL_GetAll` (+`@IsLegacy/@IsSubcontractors/@SupplierId`) · `SP_DispatchOrderFCL_CreateWithTO` (+`RecomputeTotals`, status khởi tạo = 1) · `SP_GetAllLocations` (+`@BranchId`) · `Ports.BranchId` · `SP_Fee_GetForDriver` · `draft.SP_DraftEntries_Insert` (+`ShippingTask`). Lệnh FCL v2 kẹt `Status=0`: còn **0**.
- ⇒ **Mọi dòng `⬜ deploy` / `⬜ ng build` / `⬜ chạy SQL` nằm ở các section bên dưới coi như XONG tính đến mốc này.** Việc còn lại của các section đó chỉ còn **test E2E** (đã liệt kê sẵn trong từng mục) và các quyết định nghiệp vụ chờ anh chốt.

**2 ngoại lệ CÓ CHỦ ĐÍCH (không phải sót):**
- ⏸ `Migration_AccountingEntry_P50_20260710.sql` (bút toán đối ứng P5.0) — **chưa chạy**, đúng quyết định TẠM DỪNG.
- ⬜ `Migration_FCL_GrantAcceptClosing_20260710.sql` — **`FCL_ACCEPT` vẫn thiếu role `DV` + `DV-M`** (verify 2026-07-24: ACCEPT mới có ở CSVT-M, DV-CBT, DV-HCM, DVM-HCM, GĐ, IT, QL, TQ-TC) ⇒ **điều vận chưa thấy nút Duyệt B1**. Anh nói tự bổ sung; cấp xong phải đăng xuất/đăng nhập lại (quyền nằm trong JWT).

## ▶ Vietmap XE CON + Gemini đọc hóa đơn — 2 fix BE, build 0 err, CHỜ REDEPLOY API (2026-08-04) — chi tiết ở done.md
Hai fix BE độc lập, **chỉ BE, cần tắt API → `dotnet publish`** mới có tác dụng. DB KHÔNG đụng.
1. ⬜ **Vietmap** [VietmapApiController.cs](../../../NewAPI/API/Controllers/Commons/VietmapApiController.cs): Route v4 ép `profile=car` (tránh né đường cấm theo giờ), **route-tolls giữ nguyên 5 hạng** (giá phí vẫn đúng hạng xe). Xóa hàm `MapVehicleProfile`.
2. ⬜ **Gemini** [GeminiAIRepository.cs](../../../NewAPI/API/Repositories/CustomerCommunicate/GoogleServices/GeminiAIRepository.cs): prompt số VN (`.`=nghìn) + kiểm `net+thuế=tổng` + giữ đuôi MST; `mediaResolution` LOW→MEDIUM (chống bịa field). Test thật hoadon2 @ MEDIUM đúng hết. ⚠ Ảnh chụp nghiêng vẫn có thể nhầm → khuyến nghị scan/PDF sạch.
- ⬜ Sau deploy: đọc lại hóa đơn trong app xác nhận. (tùy chọn) thử `HIGH` cho ảnh chụp nghiêng.

## ⏸ Vé tháng trạm thu phí (Monthly Toll Pass) — THIẾT KẾ xong, CHỜ ANH DUYỆT rồi soạn .sql (2026-08-04, CHƯA CODE, CHƯA SQL)
Xe mua **vé tháng** một trạm ⇒ **KHÔNG ghi phí/lượt tại thời điểm lập lệnh** (giá trị Vietmap sai bản chất), mà là **chi phí tháng phân bổ** cho các chuyến. Anh chốt: **ghi cờ vé tháng** trên dòng ETC; phân bổ **vé/lượt = vé_tháng / N** (N = số chuyến qua trạm trong tháng); nếu **N>30 thì chia 30** (vé = vé_tháng/30, mẫu số = `MIN(N,30)`, hằng 30 cố định); **đồng bộ tên trạm**.
- **Thiết kế đã trình** (chờ duyệt → mới soạn SQL, nguyên tắc #1): bảng MỚI `Tbl_TollMonthlyPass` + `Tbl_TollMonthlyPass_Allocation` (phân bổ ra bảng riêng, **không phá** số gốc); ALTER `DispatchOrderFCLEtc +IsMonthlyPass BIT` + TVP **type V3** + recreate `SP_..._CreateWithTO`/`DriverUpdate`; danh mục Trạm +`VietmapName` (alias đồng bộ tên); SP `GetPaging/GetById/Create/Update/Delete/GetActiveByVehicle/RunAllocation`.
- **Đã chốt**: có cờ · bảng chi phí riêng · hiệu lực theo khoảng ngày · phát hiện cả auto+thủ công · N=số lượt qua trạm · mẫu số `MIN(N,30)` · phân bổ ghi bảng riêng (idempotent, không hồi tố phá dữ liệu).
- ⬜ **CÒN**: anh duyệt thiết kế → em soạn `.sql` trình duyệt → BE/FE.

## ▶ Báo giá DK04 + DK05 + Hợp đồng — Sort đã-duyệt-xuống-dưới + Phân trang FE chọn size (2026-08-01, FE-only, tsc 0 lỗi, CHƯA COMMIT) — chi tiết ở done.md
Thuần FE, KHÔNG đụng BE/SP. Các màn: load-all (`fetchSize=9999`) → sort `step=3` xuống dưới (trong nhóm `Id` giảm dần) → phân trang client-side (getter `pagedFilter`/`pagedDatas`, `pageChanged` chỉ set `pageIndex`, không call API) + dropdown chọn size `[10,20,50,100]` mặc định 20.
- ✅ **XONG 3 màn**: DK04 (`quotation-dk04`), Hợp đồng (`contract-customer`), **DK05 (`quotation-customer`)** — cùng model `QuotationCustomer` có `step`, "đã duyệt" = `step===3`.
1. ⬜ Anh `ng serve` xem 3 màn → ổn thì **`ng build` production + commit/push**.
2. ⚠ Lưu ý: module `customer-dk05` (khác, model `SalesCustomer` KHÔNG có `step`) — nếu sau này cần sort thì phải chốt map "đã duyệt" theo `accept`/`ok`. Hiện KHÔNG trong phạm vi.

## ▶ Quy trình Đề xuất & Duyệt Danh mục (Master Data Change Approval) — SRS+SOP xong, CHỜ ANH DUYỆT THIẾT KẾ rồi P1 SQL (2026-08-01, CHƯA CODE) — chi tiết ở done.md
Kiến trúc **PA-A hàng chờ đề xuất song song**: 1 bảng generic `Tbl_CategoryApproval` (CategoryType/Action/TargetId/PayloadJson/Status 0chờ-1duyệt-(-1)từchối-(-2)hủy). MỌI thao tác Tạo/Sửa/Xóa danh mục (mọi loại, KHÔNG ai áp thẳng kể cả người có `_ACCEPT`) → tạo đề xuất → duyệt xong BE mới gọi ĐÚNG SP `_Create/_Update/_Delete` thật (dispatch qua dictionary `CategoryType→applier`). KHÔNG ALTER bảng danh mục, KHÔNG đụng SP cũ.
- **Đã chốt:** duyệt cả 3 thao tác · áp chung mọi loại (không pilot) · người duyệt = `{CODE}_ACCEPT` · **người duyệt ĐƯỢC tự duyệt đề xuất của mình** (GĐ-3).
- **Tài liệu:** `docs/category-approval/` (SRS-CATAPP-001 + SOP-CATAPP-001, có .md + .docx). Google Docs trên Drive (bản mới nhất): SRS `1s95hD0pnsTZcpKwb0teFaPIo1NEDz_vQ4qOe7Neiedw` · SOP `1wKdKd6Mw6a7_1T_O_WX9EdKQWqPgrhN09SETp38wBZY`.
1. ⬜ **Anh duyệt SRS/SOP** (P0). 4 vấn đề mở còn lại KHÔNG chặn P1: thứ tự nối loại · chính sách nhiều đề xuất trùng 1 bản ghi · noti SignalR/FCM · có giữ CRUD trực tiếp cho Admin/khởi tạo không.
2. ⬜ **P1** soạn `.sql`: bảng `Tbl_CategoryApproval` + 6 SP (`_Submit/_GetPaging/_GetById/_Approve/_Reject/_Cancel`) — trình anh duyệt rồi anh tự chạy.
3. ⬜ **P2** BE: `CategoryApprovalController` + repo + interface + cơ chế applier (dictionary DI). **P3** FE: màn "Duyệt Danh mục" chung + chuyển modal danh mục sang Submit. **P4** nhân rộng applier từng loại + test E2E.
- ⚠ Drive MCP KHÔNG có update-in-place/delete → mỗi lần sửa docs = tạo file trùng tên; anh xóa tay bản cũ.

## ✅ Phiên 2026-07-27 — EUP API v3 (BE) + Duyệt nhiều Workflow (FE) — ĐÃ DEPLOY + TEST OK (2026-07-28) — chi tiết ở done.md
**1. EUP v3 (BE NewAPI master `b525a19`)** — adapter Innvie↔EUP v3.0.2. `GetRealtimeByCars` sang `/gps/realtime`; thêm `GetCars` + `GetHistory`; `VehicleGetDistance` đọc creds từ config (bỏ hardcode + host cũ). **✅ Đã deploy + test OK** (server đã có `appsettings.Production.json` 3 key EUP).
- ✅ **Tài liệu API cho Innvie**: `NewAPI/docs/Garage_API_Documentation_APImoi_2026-07-27.docx` (mục 9–12). ⬜ **Gửi Innvie** (điền base URL host thật vào tài liệu nếu cần).

**2. Duyệt nhiều Workflow (FE main `b46d854`)** — loại nháp 4/6. Thuần FE. **✅ Đã deploy + test OK.**

**Bulk approve còn 2/6**: Payment + Debit (để sau — cần kiểm tra kỹ hơn).

## ▶ Nháp ShippingTask — P4 View+Sửa+Promote màn CS + duyệt nhiều (2026-07-25, BE+FE build 0 lỗi, ĐÃ COMMIT+PUSH, chờ deploy + test E2E) — chi tiết ở done.md
Host = màn CS `shipping-task-cs` (KHÔNG opman). CS mở nháp SỬA ĐƯỢC + tự tick "Chuyển việc cho Điều vận" (status 0/1) → "Xác nhận chuyển sang ERP". BE `ShippingTaskController.AddFromDraft` (clone Shipment, KHÔNG SQL mới); FE service+modal+list+model.
- **⚠ HÔM NAY CÓ ĐỔI BE** (2 commit, chỉ file `ShippingTaskController.cs`): `600fdd5` endpoint MỚI `AddFromDraft` · `ec27708` fix `MarkPromoted` = **PromotedShipmentId = Id CHUYẾN vừa tạo** (KHÔNG phải ShipmentId lô — sửa vì draft hiển thị sai), `PromotedRefNo = ReferCode` (fallback JobId lô). ⇒ **PHẢI redeploy API**, nếu chỉ deploy FE thì nút Xác nhận 404 + giá trị ghi ngược vẫn sai.
- Chuỗi fix FE promote lẻ: ngày invalid (`803a8c0`), cột Nhóm thực hiện rỗng (`9b30c82`), 400 operatorId null (`ac32550`).
1. ⬜ **Tắt API → build/publish** (endpoint AddFromDraft + fix MarkPromoted) + `ng build` deploy FE. **draft-web/DraftAPI KHÔNG đổi.**
2. ⬜ Test E2E: tạo nháp draft-web → màn CS dòng vàng → sửa field → tick giao Điều vận → Xác nhận → chuyến thật status=1 + OpMan noti; nháp biến mất; draft-web hiện **Id chuyến vừa tạo** + ReferCode; bấm 2 lần không trùng.
3. **P5 duyệt hàng loạt (bulk approve) — kế hoạch chốt: cả 6 loại draft** (FE lặp endpoint cũ · tiếp tục+tổng kết khi lỗi · ShippingTask status=0). Khuôn: mỗi modal +`viewDraft(...,silent)` +`approveDraftSilent()` (tái dùng transform, không show/confirm/toast); list +checkbox chọn nhiều dòng nháp +nút "Duyệt nhiều (N)" chạy `concatMap` tuần tự.
   - ✅ **XONG 4/6 loại**: **ShippingTask** + **Lô thường** (FE main 52ee608) + **Lô Canon** (FE main 1863044) + **Workflow/PCCV** (FE main `b46d854`, 2026-07-27 — xem section 2026-07-27). Tất cả ng build/tsc 0 lỗi mới, chờ ng build deploy.
   - ⬜ **CÒN 2/6 (để sau — cần kiểm tra kỹ hơn, anh chốt 2026-07-27)**: Thanh toán (`payment`/`modal-payment-detail`), Debit (`debit-note`/`modal-debit-notes`).

## ✅ ĐÃ DEPLOY 2026-07-24 (trước đó: CHỜ DEPLOY 2026-07-16 — FE main 81f6f2b · BE master 740bdf4) — chi tiết ở done.md
2 tính năng phần dầu, SQL đã chạy, BE+FE build 0 lỗi, **đã deploy**:
1. **Cấp dầu theo lệnh — Hủy phiếu ĐÃ XUẤT + nhả lệnh về GetForSummary**: SP `SP_DriverFuelApproval_Cancel` (Status=-1 + reset 4 nhóm cờ) + endpoint `POST /api/DriverFuelApproval/Cancel` (quyền ACCEPT) + FE `modal-fuel-summary` (2 nút Hủy phiếu(-1)/Hủy IGAS hết hạn(-2) loại trừ theo hạn đổ `isIgasExpired()`). ⬜ CÒN: **test E2E** — xuất phiếu → Hủy + nhập lý do → tạo phiếu mới cùng xe thì lệnh hiện lại; phiếu đã đổ (`QuantityIgas>0`)/đã chốt phải bị SP chặn.
2. **Chốt dầu phương tiện — Sửa phiếu nháp**: hiện lại nút Tải/xóa dòng + khóa đổi xe + "Tải dữ liệu" chạy MERGE (giữ dòng cũ). FE-only. ⬜ CÒN: **test** mở phiếu nháp → "Bổ sung dữ liệu mới" không mất dòng cũ. **SP `GetCandidatesForUpdate` DEFERRED** (chỉ làm nếu phát hiện dòng nguồn vô hiệu lọt phiếu).

## ⏸ Danh mục Máy phát điện (Generator Catalog) — Phương án A, KHÔNG khấu hao (2026-07-16, TẠM GÁC — CHỜ ANH GỌI; chưa chốt 5 điểm, CHƯA CODE, CHƯA SQL)
Thay file Excel `NewAPI\docs\Danh sách máy phát điện chuẩn.xlsx` (29 máy) bằng màn Danh mục trong nhóm `danhmuc/`. Chỉ quản lý **lý lịch máy** (thêm/sửa/xóa/xem/tìm/xuất Excel) — bỏ toàn bộ khấu hao (anh chốt). Bảng `Tbl_Generator` MỚI song song; "Số xe" chỉ text tham chiếu (không link Vihicle, không nối dầu FCL). FunctionCode dự kiến **F046**.
- **Kế hoạch đầy đủ + 5 câu hỏi chờ chốt**: [generator-catalog-plan.md](generator-catalog-plan.md).
- Chốt xong 5 điểm (mô tả tách/gộp · giữ/bỏ nguyên giá+ngày SD · hãng nvarchar/OtherCategories · xác nhận F046 · seed 29 dòng) → soạn `Migration_Generator_Schema` trình duyệt → BE → FE.

## ⏸ JobID nghiệp vụ N01–N11 — phân tích dữ liệu + thiết kế đề xuất (2026-07-14, TẠM GÁC — CHỜ ANH GỌI; chưa chốt 4 câu, CHƯA CODE, CHƯA SQL)

Nguồn: `D:\Delta\DeltaSoft\NewAPI\docs\JOBID.docx` (26/6/2026) — xem [[reference_jobid_appendix]] trong memory. Yêu cầu của anh: **xây chức năng quản lý thông tin định danh Job nghiệp vụ + thêm 1 trường mới vào `Shipment`**, sao cho vừa test được job mới vừa **không đụng job cũ đang chạy**.

### Thống kê dữ liệu thật (12 tháng: 76.072 lô, `Shipment`, Deleted=0)
| Loại (`OtherCategories.SHIPMENT_T02`) | Số lô | Booking | HBL/MBL | Tờ khai | Cont | Kiện | CBM | GW |
|---|---|---|---|---|---|---|---|---|
| TR Inland Trucking | 42.977 | 1.020 | 39.310 | 38.623 | 46 | 96 | 4 | 24 |
| SI Sea Import | 7.776 | 99 | 7.330 | 6.734 | 2.992 | 2.538 | 1.401 | 3.259 |
| SE Sea Export | 7.497 | 6.152 | 4.556 | 6.608 | 1.634 | 1.562 | 222 | 2.433 |
| AI Air Import | 5.163 | 152 | 4.492 | 4.721 | 7 | 3.472 | 65 | 3.736 |
| DS Domestic | 4.011 | 190 | 1.381 | 3.668 | 32 | 2.554 | 14 | 2.754 |
| AE Air Export | 2.017 | 732 | 1.156 | 1.904 | 6 | 1.521 | 62 | 1.834 |
| CBT | 805 | 6 | 665 | 713 | 0 | 655 | 1 | 657 |
- **TR = 56% và là sọt chung** (vẫn ghi vận đơn/tờ khai nhưng gần như không có cont/kiện/CBM). **Milkrun, xe thuê bao, đường sắt hiện lẫn trong TR/DS — không có mã riêng.**
- `Shipment.Services` free-text, **99% NULL** → không dùng để phân loại dịch vụ được. `JobType` gần như luôn 0; `ShippingType` (0/1 ≈ FCL/LCL) chỉ có ở ~15k lô.
- Chỉ **7.774/76.072 lô (10%)** có `ShippingTask`. Nhưng **"Số lệnh vận tải" đã có sẵn**: `DispatchOrderDetailed.JobId` = 326.755 dòng, **100% có JobId**.
- Mã **`IV` (Investment) / `RP` (sửa xe) / `THIR` (HĐ bên thứ 3) không phải lô hàng** — đang mượn lô để gánh chi phí (đúng thứ tài liệu xếp vào **JobID kế toán K04…**).
- **Format `JobId` hiện tại**: `S + <HN|SG|VT> + yyMM + 5 số cuối CustomerCode + seq5` (vd `SSG2607`+`01194`+`00001` với KH `DK0501194`). ⇒ **KHÔNG nhúng mã N01… vào chuỗi JobId** (đang in/tham chiếu ở hàng chục bảng) — phân loại để ở **cột riêng**.

### 3 lỗ hổng xuyên suốt (không riêng loại nào)
1. **Không có cột "tên hàng"** trên `Shipment` (N09/N10/N11 đều bắt buộc). Cũng không có: tuyến vận tải, loại xe thuê bao, km đầu/cuối, ga nhận vỏ/ga hạ hàng, địa chỉ đóng/trả, giờ xe có mặt, số DS, biển số xe.
2. **Chứng từ KHÔNG có danh mục loại**: 128.493 file lô hàng (`AttachFiles`, `FunctionName='SHIPMENT'`, `RefNo = Shipment.Id`) có `AttachFileTypeId = 0` **hết**, `Title` gõ tay (`tk`, `BK`, `1`). Bảng `AttachFileType` (8 dòng) là **hồ sơ nhân sự**, không mượn được ⇒ hiện **không thể biết lô đã có Booking Note / tờ khai / EIR hay chưa**.
3. **Không có khái niệm "bắt buộc theo loại"** và không có trạng thái hoàn thiện (chỉ `IsFinish` bit gạt tay).

### ⚠ Ràng buộc lớn nhất — vì sao KHÔNG làm bảng lô mới
`Shipment` bị **12 bảng nghiệp vụ trỏ vào**: `Advances`, `AdvancesTransfer`, `Payments`, `PaymentsCBT`, `DebitNotes`, `tbDebt`, `Workflow`, `ShippingTask`, `Tbl_PendingInvoice`, `DispatchOrderCBT`, `ShippingCanon`, `OpenShipment`. Làm bảng lô mới ⇒ phải clone cả tạm ứng/thanh toán/debit/workflow mới test được chuỗi thật.

### Thiết kế đề xuất (anh đã đồng ý hướng: **1 cột + chức năng danh mục cấu hình**)
| Đối tượng | Vai trò |
|---|---|
| `Shipment.JobCode VARCHAR(3) NULL` | N01…N11. **NULL = lô cũ** ⇒ SP/màn cũ không thấy gì khác (khuôn `IsLegacy` của TO↔FCL) |
| `Tbl_JobType` | 11 loại job nghiệp vụ (mã, tên, dịch vụ, map sang ShipmentType/ImportExport hiện có) |
| `Tbl_JobField` | Danh mục trường: FieldCode, tên, kiểu, **nguồn** = trỏ cột `Shipment` có sẵn **hay** trường mới |
| `Tbl_JobTypeField` | Loại job ↔ trường: **Phase 1 = định danh (bắt buộc lúc tạo) · 2 = hoàn thiện (bắt buộc trước kết thúc/debit) · 3 = nghiệp vụ**, IsRequired, thứ tự |
| `Tbl_JobFieldValue` | Giá trị các **trường mới** dạng key–value theo ShipmentId ⇒ thêm trường KHÔNG cần `ALTER`/build lại. Đổi lại khó report thẳng bằng SQL (chấp nhận: toàn trường mô tả, không phải trường tính tiền) |
| `Tbl_JobDocType` + `Tbl_JobTypeDoc` | Danh mục loại chứng từ + chứng từ nào bắt buộc cho loại job nào, phase nào |
| `AttachFiles.DocTypeCode VARCHAR(20) NULL` | Gắn loại cho file; **file cũ NULL** = không phân loại |
- **Trường đã có cột** thì cấu hình chỉ **trỏ tới tên cột**, KHÔNG lưu lại giá trị (tránh dữ liệu 2 nơi).
- Form tạo Job **tự sinh theo cấu hình** (chọn N01 → hiện đúng bộ trường N01) + thanh **"% hoàn thiện"** liệt kê trường/chứng từ còn thiếu.
- Màn hình/SP/endpoint **MỚI hoàn toàn** (`SP_Job_*`, `JobController`, list lọc `JobCode IS NOT NULL`), quyền riêng để chỉ nhóm test thấy menu. **Màn lô cũ không sửa 1 dòng.** Rollback = set `JobCode = NULL` / `Deleted = 1`.

### ⬜ CHỜ ANH CHỐT (rồi em mới soạn file SQL thiết kế trình duyệt)
1. **N02/N05 (CFS)**: tách **mã loại riêng** hay giữ SE/SI + cờ LCL?
2. **42.977 lô TR cũ**: có **map ngược** về N07–N10 không, hay chỉ áp từ lô mới trở đi?
3. **N08 xe thuê bao = 1 JobID / 1 ngày / 1 xe**: phần mềm **tự sinh hàng ngày** hay người dùng tạo tay?
4. **`IV` / `RP` / `THIR`**: chuyển hẳn sang **JobID kế toán (K01–K07)** hay tạm để yên?

## ▶ Phiên 2026-07-13 (chiều) — Chốt dầu phương tiện (F039): sai số liệu sau khi DUYỆT + list dựng lại theo khuôn shipment-normal

### ★ BUG SỐ LIỆU — `SP_DriverFuelClosing_Update` dùng công thức CŨ (chưa chạy SQL)
Anh báo *"duyệt xong số liệu ở NGOÀI phiếu bị thay đổi"*. Truy: FE bấm Duyệt = `saveChange(andApprove)` ⇒ **gọi Update TRƯỚC** rồi mới Approve. `_Approve` KHÔNG đụng số liệu (chỉ set cờ nguồn + Status=1), nhưng `_Update` **tự tính lại header** bằng công thức cũ:
- **Ngược dấu**: Update `Sup − Dem` (A−C) trong khi Create/FE là `Dem − Sup` (C−A).
- **Bỏ quên B**: không cộng dầu còn thừa (source 6) vào `NetLiters`; `NetAmount` cũng thiếu tiền của B.
⇒ Phiếu tạo-một-lần thì đúng; phiếu bị Update (nhất là lúc duyệt) bị ghi đè sai. Modal tính client-side theo công thức đúng nên **trong phiếu vẫn hiển thị đúng** — chỉ **list** (đọc header đã lưu) mới lộ số lệch.
- ✅ **ĐÃ CHẠY** `NewAPI/migrations/Migration_DriverFuelClosing_FixUpdateFormula_20260713.sql` (verify read-only 2026-07-24: `_Update` modify 07-13 15:50, thân có `@Leftover` + `NET = B + C − A`; query [3] trả **0 dòng** ⇒ 5 phiếu lệch đã tính lại đúng). Không cần deploy BE/FE (chữ ký SP không đổi).
- **5 phiếu lệch (rà 2026-07-13)**: Id 8 `DFC-202607-004` (ĐÃ DUYỆT) −19,47 → **+20,75** ⚠ đảo chiều thu↔chi · Id 4 +120,01 → −39,13 ⚠ · Id 3 +161,68 → −92,67 ⚠ · Id 2 +163,41 → +132,47 · Id 1 (ĐÃ DUYỆT) 0 → +9,68. **Nếu số cũ đã dùng trừ/chi lương → báo kế toán đối chiếu.**
- Không sửa được qua UI: 5 phiếu đều do người khác tạo (`dien.hoang`, `tuyet.nguyen`) + 2 phiếu đã duyệt (SP chặn *"Phiếu đã chốt"*). Gate nút Sửa/Xóa = **chủ tạo + phiếu nháp** — anh chốt **GIỮ NGUYÊN** (Admin không được ưu tiên).

### ★ LIST — dựng lại theo khuôn `shipment-normal` (FE, ng build 0 lỗi)
- **Không cuộn dọc được** (zoom là mất dữ liệu): list dùng `box box-info` + `box-body` trơn, thiếu `box-chieu-cao` + `table-responsive` ⇒ không có vùng cuộn, mà `.content-wrapper` bị khóa `height: calc(100vh - 2px)`. Nay theo đúng mẫu: `box box-primary box-chieu-cao` + `box-body table-responsive no-padding` (mẹo: `.table-responsive` đặt `overflow-x:auto` ⇒ CSS tự cho `overflow-y:auto`).
- **thead cố định** 2 hàng sticky nền `#dcefe5f6` (tiêu đề `top:0`, hàng lọc `top:22px`) + **hàng lọc theo cột** (Số phiếu/Biển số/Lái xe/Lý do/Trạng thái/Người tạo — client-side trên TRANG đang tải vì list là server-paging).
- **Toolbar Thêm/Sửa/Xóa/Xem** ở header + chọn dòng bằng checkbox (`clickRow`+`icheck`), thay cho nút icon từng dòng.
- **5 cột luôn rỗng đã thay**: `closeReasonName`, `approvalDiffQty`, `dispatchOrderQty`, `additionalFeeQty`, `topUpLiters` là field của thiết kế chốt-theo-LÁI-XE cũ, SP mới không trả. Nay: Lý do chốt map từ enum FE (`closeReasonText`), 4 cột số = **Cấp VH (A) · Định mức VH (C) · Cấp MP (A) · Định mức MP (C)**.
- ✅ **ĐÃ CHẠY** `NewAPI/migrations/Migration_DriverFuelClosing_GetPaging_CreatedByName_20260713.sql` (verify 2026-07-24: SP modify 07-13 21:50, thân có `CreatedByName`). Không cần deploy BE.
- ⬜ `ng build` + deploy FE.

## ▶ Phiên 2026-07-13 — Draft trong ERP (job-canon / công việc) + cảng theo chi nhánh — FE xong (tsc 0 lỗi mới), CHỜ deploy + 2 SQL

### ĐÃ SỬA (FE-only, đã commit — chỉ cần `ng build` + deploy, KHÔNG đụng BE/SQL)
1. **List Job Canon trắng bảng khi có nháp**: `DatePipe` throw với chuỗi `13/07/2026` (payload nháp lưu `dd/MM/yyyy`) → **vỡ cả `*ngFor`**, không dòng nào hiện (kể cả dòng ERP thật). Fix `mapDraftToShipmentRow` parse ngày → `Date` (`parseDraftDate`), cột Ngày đổi `dd-MMM-yy` → **`dd/MM/yyyy`**. ⚠ Bẫy chung: **mọi cột date-pipe bind field lấy thẳng từ payload nháp đều dính** — luôn parse trước.
2. **Promote công việc nháp lỗi 400** (`POST /api/Workflow/PromoteFromDraft`): payload nháp có `"status": true` (bool) mà BE `Workflow.Status` là **int** ⇒ ASP.NET chặn ở **model-binding**, chưa vào thân action (nên không có message — action luôn `Ok(...)`). Fix FE `_toPromoteItem()` ép kiểu số (`status`/`jobToughness`/`customerId`/`shipmentId`/`branchId`/`jobGroupId`/`handlingGroupId`/`listHandlingGroupId`). + thêm nhánh error cho `subscribe` (trước đó lỗi HTTP không reset `flagSave` → nút "Xác nhận chuyển sang ERP" **kẹt vĩnh viễn**).
3. **Dropdown Khách hàng trống khi xem nháp CV**: `SP_Customer_GetAll` chỉ trả TẤT CẢ KH khi `AuthorisationLevel<=1`; cấp cao hơn chỉ thấy KH trong `PermissionCS` (BranchId lấy từ token ở `CustomerController:63`). Nháp do bot/NV khác tạo trỏ tới KH ngoài phạm vi ⇒ ng-select không map được. Fix `_ensureDraftCustomer()` bơm KH từ payload vào `listCustomer` (gọi ở `viewDraft()` **và** cuối `loadCustomer()` vì list về sau sẽ gán lại mảng).
4. **Ô "Thời gian bắt đầu" (+ Cut-off) không sửa được**: handler `selectedNgaybatdau()` có guard `if (== null)` → ô đã có giá trị thì chọn ngày mới bị bỏ qua. Widget đặt **`autoUpdateInput: false`** ⇒ ô CHỈ đổi khi handler gán vào `entity`. Đã bỏ guard (áp cho cả công việc thật). ⚠ **CÒN**: thư viện `daterangepicker` **tự tắt `autoApply` khi `timePicker: true`** ([daterangepicker.js:374]) ⇒ phải bấm nút **"Đồng ý"** callback mới chạy; đóng lịch bằng click ra ngoài chỉ bắn `hide` → rơi vào `closedNgaybatdau()` **vẫn còn guard `== null`** → không gán. Muốn "chọn ngày là ăn ngay" thì bỏ nốt guard ở các handler `closed*`. (Anh đã né bằng cách sửa bên site nháp.)
5. **Cảng/bãi — BỎ lọc chi nhánh ở màn nghiệp vụ** (anh chốt): lô chi nhánh này vẫn đi cảng chi nhánh khác (HN → cảng Hải Phòng). `modal-shipping-task-cs.loadPorts()` + `modal-dispatch-order-fcl-v2.loadPorts()/_loadAllLocations()` quay về `getAll()` / `getLocations()` không truyền chi nhánh. **Trang Danh mục Cảng/Bãi GIỮ** dropdown lọc + cột chi nhánh (chỉ để phân loại).

### ANH CẦN
1. ⬜ `ng build` + deploy FE.
2. ✅ **ĐÃ CHẠY (2026-07-14)** `NewAPI/migrations/Migration_GetAllLocations_BranchId_20260710.sql`. **Đây chính là thủ phạm** anh báo *"thêm location cảng/bãi ở FCL v2 không lên dữ liệu"*: `SP_GetAllLocations` trên DB chỉ có `@ListCust`, trong khi BE ([TransportOrderRepository.cs:177](../../../NewAPI/API/Repositories/Transports/TransportOrderRepository.cs#L177)) **luôn** `Add("@BranchId", branchId)` ⇒ SQL ném *"too many arguments specified"* ⇒ API 500 ⇒ `listAllLocations = []` → **rỗng SẠCH** cả 86 cảng lẫn kho/nhà máy KH (không phải "thiếu cảng chi nhánh"). Verify sau khi chạy: SP có 2 param, `EXEC SP_GetAllLocations` → 678 điểm (86 cảng). Không cần deploy BE.
3. ✅ **ĐÃ CHẠY** `Migration_Ports_ResetBranchId_20260713.sql` — DB hiện: **88 cảng `BranchId = NULL`** (dùng chung) + **4 cảng `BranchId = 5`** (HCM: Cát Lái, SINOVNL Tân Vạn, Bãi Delta Bình Thung, Ga Trảng Bom). FE truyền `branchId = 0` (đã bỏ lọc) ⇒ ra hết, gồm cả 4 cảng CN5.

### ✅ XONG — list Công việc: lấy hết theo dải ngày + phân trang FE (anh chốt: KHÔNG tách BE/FE cho đơn giản)
Bỏ phương án "tách tab nháp + sửa BE". Cách đã làm (FE-only, `ng build` 0 lỗi, **KHÔNG đụng BE**):
- `loadData()` gọi API với `pageIndex=1` + `pageSize=99999` → lấy **toàn bộ** trong dải ngày. Giữ `pageIndex=1` nên **BE vẫn tự trộn nháp** (`DraftType='Job'`) như cũ ⇒ không phải sửa `WorkflowController`.
- **Sort chung theo `createdDate` mới→cũ** sau khi trộn ⇒ nháp nằm đúng dòng thời gian, không còn ghim cứng lên đầu che công việc vừa promote.
- **Phân trang client-side** (`visibleData` getter); `totalRows = listWorkflow.length`, **KHÔNG dùng `res.data.totalRows`** — BE cộng dư số nháp vào đó (`TotalRows += draftRows.Count` trong khi nháp chỉ chèn ở trang 1) ⇒ chính là thứ đẻ ra **trang cuối rỗng**. Đổi trang không gọi lại API.
- Tách `pageIndexFinish` cho tab "Kết thúc" (vẫn server-paging) — trước 2 `<pagination>` dùng chung `pageIndex` và `loadDataFinish()` cũng đọc biến đó → lệch trang giữa 2 tab.
- ⚠ Đánh đổi: dải ngày rộng (vài tháng) sẽ tải nặng hơn. Nếu chậm → cân nhắc giới hạn dải ngày hoặc quay lại server-paging + tab nháp riêng (bug `TotalRows` bên BE vẫn còn nguyên, chỉ là FE không dùng tới nữa).

## ▶ Phiên 2026-07-11 — 3 fix nhỏ, chờ chạy SQL / deploy

### 1) Chốt dầu — bỏ Type=0 khỏi nguồn B (dầu còn thừa) — ✅ ĐÃ CHẠY (2026-07-11)
Bug: `SP_DriverFuelClosing_GetCandidates` đang chạy (deploy) có source 6 (B "dầu còn thừa") lọc `WHERE (a.[Type]=0 OR a.Type=2)` — **gồm cả Type=0** (tạm ứng xe nhà), sai thiết kế (comment + file `LeftoverB_20260707` đều ghi Type=2). Hậu quả: 11.170/43.855 phiếu Type=0 lệch Duyệt≠IGAS bị **cộng ngược** (Quantity−QuantityIgas) vào NET (vd 007262: A=−19.27 + B=+80.73 = +61.46 thay vì −19.27). SP đã bị **sửa tay lệch migration** (thêm Type=0, `ValidTime→CreatedDate`, `>0→<>0`).
- **Chốt với anh (2026-07-11):** Type=0 tạm ứng CHỈ vào nguồn A (source 1, trừ theo IGAS thực đổ); bỏ khỏi nguồn B. Phiếu Type=0 **IGAS trống** → **không** vào chốt (phương án a, đúng "số tạm ứng = số IGAS thực đổ").
- **File** `NewAPI/migrations/Migration_DriverFuelClosing_FixLeftoverType_20260711.sql` (đã đồng bộ bản đang chạy): DROP+CREATE `_GetCandidates`, (a) source 6 `(Type=0 OR Type=2)→Type=2`; (b) source 1 lọc ngày `ValidTime→CreatedDate` (vì ValidTime lệch 2-4 ngày sau CreatedDate → tạm ứng rớt khỏi phiếu chốt; anh tự đổi khi chạy).
- ✅ **ĐÃ CHẠY 2026-07-11** — tạm ứng Type=0 hiện đúng ở nguồn A (trừ theo IGAS thực đổ), không còn ở B. KHÔNG deploy API/FE.
- ⚠ Phiếu chốt **đã lưu** trước đây (dính dòng B Type=0 sai) không tự sửa — cần file dọn riêng nếu muốn tính lại kỳ cũ. ⚠ Phiếu Type=0 **IGAS trống** vẫn không vào chốt (đúng phương án đã chốt).

### 2) F039 Chốt dầu phương tiện — GRANT đủ action (fix 403 Create) — ✅ ĐÃ CHẠY (2026-07-11)
Tạo phiếu chốt dầu tháng bị **403** tại `POST /api/DriverFuelClosing/Create`. Gốc: `ActionInFunctions` F039 CHỈ có VIEW; Permissions chỉ role `ACC-VT` có VIEW → không role nào có `F039_CREATE`. File grant gốc 2026-06-04 chưa chạy trọn.
- **File** `NewAPI/migrations/Migration_F039_GrantActions_20260711.sql` (idempotent): đăng ký đủ 5 action + cấp CREATE/UPDATE/ACCEPT/DELETE cho mọi role đang có F039_VIEW (=ACC-VT) + Admin đủ 5.
- ✅ **ĐÃ CHẠY 2026-07-11.** User cần **relogin** (quyền trong JWT) → hết 403. Role khác cần tạo phiếu thì báo em thêm.

### 3) PCCV (Job draft) — sửa hiển thị ngày khi đọc nháp qua ERP — FE+BE code xong, CHỜ DEPLOY
Nháp PCCV (DraftType='Job') lưu ngày lẫn lộn `dd/MM/yyyy`, `YYYYMMDD HH:mm:ss`, `YYYY-MM-DD HH:mm:ss` (bot ghi thẳng Draft API). ERP hiển thị sai vì bind thẳng chuỗi.
- **FE** `modal-workflow.viewDraft()`: thêm helper `_draftDate()` parse tolerant → normalize 7 field datetime (estimatedStart/Finish/closing/inquiry×2/pickup/delivery) về `DD/MM/YYYY HH:mm:ss`. tsc sạch.
- **BE** `WorkflowController.cs` (~945): dòng nháp Job set `CreatedDate = d.CreatedAt` (trước bị default 0001-01-01). List (getpaging2) đã có sẵn `DraftDateToIso` cho estimate. compile 0 err.
- **Anh cần:** ⬜ `ng build` + deploy FE (modal) ⬜ tắt API → build/publish (BE list). Gộp chung nhịp deploy ERP.

### 4) FCL v2 — Màn thực hiện lái xe: mở khóa nhập + lưu chi phí/trốn vé + phân loại hóa đơn + phụ lục phí API — SQL ✅ ĐÃ CHẠY, code xong, CHỜ DEPLOY
Chi tiết đầy đủ: done.md section đầu. Anh test thật phát hiện lái xe bị khóa nhập + chi phí không lưu.
- **Đã làm**: (a) mở khóa lái xe nhập khi status≤2 (nhận diện `EmployeeId==driverId`) + `appendTo=body` dropdown; (b) `driverUpdate` lưu batch `listFee`(MERGE)+`listEtc.IsPassed`, gate `IsLegacy=0`; (c) phân loại chứng từ `InvoiceType` 0/1/2, "có hóa đơn" bắt đủ 6 field HĐ (type MỚI `TypeDispatchOrderFCLFeeV2`, chỉ recreate SP DriverUpdate); (d) phụ lục 9 phí → `SP_Fee_GetForDriver` + `POST /api/fee/GetForDriver` dùng chung web+app (bỏ JSON tĩnh).
- **SQL ✅ đã chạy hết**: `Migration_Fee_GetForDriver` + `Migration_FCL_DriverUpdate_SaveFeeEtc` + `Migration_FCL_DriverFeeInvoice` (supersede SP DriverUpdate + ALTER 7 cột + type V2).
- **Mobile**: prompt + skill cập nhật đủ (driverUpdate fee/etc/invoiceType + GetForDriver) — đội mobile code được.
- **Anh cần:** ⬜ tắt IIS Express → redeploy API ⬜ `ng build` FE → test E2E: lái xe status 2 nhập km+chi phí+trốn vé → Lưu → reload còn nguyên; dòng "có hóa đơn" thiếu field bị chặn; xóa dòng phí → Lưu → mất đúng dòng.

### 5) FCL v2 — thời gian bắt đầu/kết thúc + ảnh chứng từ theo dòng phí + màu list chốt dầu — SQL ✅ ĐÃ CHẠY, BE+FE ✅ đã deploy + push (2026-07-11→12)
Chi tiết: done.md section đầu. Gồm: (a) `StartedDate/FinishedDate` (web daterangepicker edit/view, app tự ghi giờ máy qua driverUpdate, ChangeStatus không auto); (b) **VÁ `SP_ChangeStatus` thiếu trên DB** (Migration_FCLStatusLog_20260710 chạy dở); (c) ảnh chứng từ theo dòng phí `PathFile` (type V2 18 cột, bắt buộc khi invoiceType=2); (d) fix màu Net list chốt dầu phương tiện.
- ⬜ **CÒN RÀ**: các object khác của `Migration_FCLStatusLog_20260710.sql` có thiếu không (vd `SP_DispatchOrderFCLStatusLog_GetByRefNo` cho timeline "Lịch sử lệnh") — nếu thiếu thì nút xem lịch sử lỗi.
- ⬜ Test E2E sau deploy: ảnh dòng "có hóa đơn" bắt buộc; giờ bắt đầu/kết thúc web nhập + app auto; màu Net xanh/đỏ list chốt dầu.

## ★★ BÚT TOÁN ĐỐI ỨNG (P5) — SQL P5.0 soạn xong, CHỜ DUYỆT + CHẠY (2026-07-10)
Chi tiết + số liệu verify DB: done.md section đầu. File: `NewAPI/migrations/Migration_AccountingEntry_P50_20260710.sql` (3 bảng + TVP + 6 SP + seed 19 rule). Đã chốt: bảng mới song song · không hồi tố · bút toán đảo.

**Anh cần (theo thứ tự):**
1. ⬜ Duyệt + chạy `Migration_AccountingEntry_P50_20260710.sql` (login `delta.erp`). Additive 100%, không đụng object cũ. ⚠ **Verify 2026-07-24: CHƯA CHẠY** (`Tbl_AccountingRule`/`Tbl_AccountingEntry` chưa tồn tại) — đúng với quyết định ⏸ TẠM DỪNG bên dưới, không phải sót.
2. ⬜ **Kế toán duyệt bản nháp Phụ lục 6.4** = `SELECT * FROM Tbl_AccountingRule ORDER BY EventCode` → bật `IsActive=1` cho 7 rule đang tắt.
3. ⬜ **File SQL riêng chưa soạn**: bổ sung danh mục TK (`OtherCategories Type='ACCOUNTING'`) — điền **tên TK** (hiện `CategoryName` = trùng mã) + thêm **TK cấp 2** `1331`, `1388` (rule VAT + phải thu khác đang chờ 2 mã này).
4. ⬜ Sau khi SQL chạy: em code BE (`IAccountingEntry` + `AccountingEntryRepository` + `AccountingPostingService` + `AccountingEntryController`) + FunctionCode mới → FE màn Sổ cái / Nhật ký chung / Bảng cân đối + danh mục Rule.

**Phase kế tiếp** (chi tiết: [advance-payment-redesign-plan.md](advance-payment-redesign-plan.md) mục P5):
- **P5.1** post cho Phiếu thu/chi (đã có định khoản tay → copy sang GL, dễ nhất).
- **P5.2** post cho Tạm ứng (rule 141/111 + 141/112, bằng chứng 20.683 dòng).
- **P5.3** post cho Thanh toán — ⚠ **BỊ CHẶN**: `Fee` 545 mã chỉ 18 mã có TK Nợ. Kế toán phải điền hết trước.
- **P5.4** Đặt cọc (244) + Nợ hóa đơn (rổ 2 — theo E1 **không lên sổ**, cần chốt lại: đã chi tiền thật mà không hiện trên sổ?).
- **P5.5** Sổ cái · Nhật ký chung · Bảng cân đối · xuất Misa (blocker H1: mức tích hợp?).

**Câu hỏi còn treo:** ghi sổ gọi từ BE **sau** khi SP legacy commit ⇒ không cùng transaction. Nếu post lỗi thì chứng từ vẫn tạo → cần màn "chứng từ chưa hạch toán" + nút hạch toán lại. Anh duyệt hướng này hay muốn transaction chung (phải clone SP legacy)?

**Anh nêu 2026-07-10 (chưa khai thác):** Tạm ứng theo quy trình có **1 hoặc 2 bước duyệt** → **ghi nhận đối ứng SAU khi qua hết các bước duyệt** (không phải lúc tạo phiếu). ⇒ điểm hook `SP_AccountingEntry_Post` cho DocType='ADVANCE' nằm ở bước duyệt CUỐI (`AcceptStep` đạt bước cuối), số bước phụ thuộc route theo nhóm phí (P2/G7). Cần chốt: bước cuối là B1 hay B2 tùy nhóm phí → BE phải biết "đã là bước cuối chưa" trước khi post.

⏸ **TẠM DỪNG** (anh chốt 2026-07-10) — quay lại sau.

## ▶ ĐÁNH GIÁ TRIỂN KHAI FCL v2 — findings từ báo cáo (2026-07-06)
Báo cáo "Đánh giá triển Lệnh vận chuyển.pdf" (ảnh 3 màn Giám đốc/điều vận/lái xe + đối chiếu quy trình 5.1.2 + 10 khuyến nghị). Đối chiếu với kế hoạch:
- **ĐÃ nằm trong kế hoạch:** #5 lái xe chưa có nút Lưu/Chốt (5.1.2.2)=nút Hoàn thành lệnh; #6 danh mục phí chưa thu gọn=config JSON allowlist; #7 phân loại có/không/nợ HĐ=3 loại chi phí + InvoiceStatus (đã thêm `InvoiceDueDate` hạn chứng từ); #2 (một phần) B1=FCL_ACCEPT.
- **✅ ĐÃ CHỐT (2026-07-07):** cấp duyệt **B1→5→chốt** (BỎ B2); **người chốt (FCL_CLOSING) = CBQL/cấp 2** (khớp báo cáo #2). Duyệt B1=FCL_ACCEPT, chốt=FCL_CLOSING, từ chối các bước dùng quyền tương ứng.
- **✅ ĐÃ CHỐT (2026-07-07):** phí lái xe **tạm giữ list fee cũ**, CHƯA làm 3 loại config (Cách C hoãn). Module **lương lái xe** tạm dừng.
- **MỚI cần bổ sung (tính năng/nhãn):** #3 đổi nhãn cột "Trốn vé"→"Đã tránh trạm"; #8 màn lái xe chưa có bản đồ lộ trình (Map API); #9 dầu máy phát cont lạnh cắm điện (không tính khi cắm điện; giờ×định mức khi không) + bù dầu đặc biệt (đã có [[project_fuel_redesign_reason_generator]]/[[project_fuel_grant_summary_flow]]); 5.1.2.6 lập báo cáo & chuyển quy trình tự động (chưa rõ scope — hỏi lại).
- **✅ BUG ĐÃ FIX (2026-07-07, tách phiếu riêng — xem done.md):** #1 cung phát sinh không vào tổng (SQL `Migration_FCL_Bug1_ExtraSegmentTotals` + FE modal); #3 tải trọng màn lái xe (map payloadWeight→tên bậc định mức); #10 VAT ETC = no-op (bảng đã đúng: trước VAT + VAT nhập tay). ✅ **SQL bug#1 ĐÃ CHẠY** (verify 2026-07-24: `SP_DispatchOrderFCL_CreateWithTO` có `EXEC SP_TransportOrder_RecomputeTotals`). **CÒN**: `ng build`.
- **Cần test:** tạo mới & phê duyệt địa điểm giao nhận khi chưa có trong danh mục (5.2.2.2); màn lái xe cần bổ sung link/tọa độ điểm giao nhận (2.2).

## ▶ Workflow FCL v2 MỚI — **SQL + BE + FE XONG (FE 2026-07-11, ng build 0 lỗi)**, CÒN mobile + owner-items + deploy
Chi tiết đầy đủ (4 phát hiện từ DB, bảng transition, lý do từng quyết định): **done.md section đầu**.
- ✅ SQL `Migration_FCLStatusLog_20260710.sql`: `Tbl_DispatchOrderFCLStatusLog` + **`SP_DispatchOrderFCL_ChangeStatus`** (đổi status + ghi log + chốt dầu, 1 transaction; chặn `IsLegacy=1`; `@EmployeeId` khớp `DriverId` cho ActionType 1/2/5) + `SP_DispatchOrderFCLStatusLog_GetByRefNo`.
- ✅ BE: `POST /api/DispatchOrderFCL/ChangeStatus` + `/GetStatusLog`; `User.HasPermission("FCL_ACCEPT"/"FCL_CLOSING")` kiểm trong thân action; `SqlException` → 400.
- **ActionType**: 1 Nhận(1→2) · 2 Hoàn thành(2→3) · 3 Duyệt B1(3→5) · 4 Chốt(5→6) · 5 **Từ chối nhận**(1→1, IsDeny=1) · 6 **Từ chối B1**(3→2) · 7 **Từ chối CHỐT**(5→3).

**CÒN PHẢI LÀM:**
1. ✅ **ĐÃ CHẠY** `Migration_FCLStatusLog_20260710.sql` (verify 2026-07-24: `SP_DispatchOrderFCL_ChangeStatus` modify 07-11 22:27, đủ 6 param gồm **`@EmployeeId INT`**; `SP_DispatchOrderFCLStatusLog_GetByRefNo` + bảng `Tbl_DispatchOrderFCLStatusLog` đều có).
2. ✅ **FE XONG (2026-07-11, ng build 0 lỗi)** — chi tiết done.md section đầu:
   - **Modal TẠO/SỬA** (modal-dispatch-order-fcl-v2): bỏ Gửi lệnh + Duyệt B2 + mọi updateState; điều vận Duyệt B1(3→5)/Từ chối B1(3→2); người chốt Chốt(5→6)/Từ chối chốt(5→3); khóa fee tab `>=4`→`>=5`.
   - **★ Lái xe (Nhận/Hoàn thành/Từ chối nhận) ĐẶT Ở modal THỰC HIỆN** `modal-execute-fcl` (anh chốt — KHÔNG ở modal tạo): Nhận(→2)/Từ chối nhận(→1 deny)/Hoàn thành(driverUpdate rồi →2/ActionType 2). Bỏ nút status-4.
   - ⚠ còn 1 updateState trong `saveSuccess()` code chết (nút đã gỡ) — dọn sau.
3. ✅ **FE service** — `changeStatus`/`getStatusLog` đã thêm.
4. ✅ **FE section "Lịch sử lệnh"** — timeline trong modal TẠO (loadStatusLog + actionTypeLabel, dòng từ chối tô đỏ).
5. ✅ **List mới** — nhãn filter + mapping status mới + `getStatusText()` FE tự tính (không dùng `rStatus`). ⬜ CÒN: nhãn `rStatus` trong SP getPaging (BE) vẫn lệch — nếu chỗ nào khác đọc rStatus thì cần sửa SP.
6. ⬜ **Quyền** `Migration_FCL_GrantAcceptClosing_20260710.sql` — cấp `FCL_ACCEPT` cho `DV`, `DV-M`. **Anh nói để sau, anh tự bổ sung.** ⚠ **Verify 2026-07-24: VẪN CHƯA CẤP** — `Permissions` FunctionId='FCL' hiện có ACCEPT ở 8 role (CSVT-M, DV-CBT, DV-HCM, DVM-HCM, GĐ, IT, QL, TQ-TC) và CLOSING ở 7 role (như trên trừ GĐ); **thiếu `DV` + `DV-M`** ⇒ điều vận không thấy nút Duyệt B1. Cấp xong user phải **đăng xuất/đăng nhập lại** (permissions nằm trong JWT claim).
7. ✅ **Dữ liệu XONG** (verify 2026-07-24: `COUNT(*) WHERE IsLegacy=0 AND Status=0 AND Deleted=0` = **0**) — không còn lệnh v2 kẹt.
8. ✅ **Status khởi tạo XONG** — anh đã sửa `SP_DispatchOrderFCL_CreateWithTO`: `[Status] = CASE WHEN @IsSubcontractors = 1 THEN 2 ELSE 1 END` (lệnh thường vào thẳng status 1 "Đã giao lái xe", thầu phụ = 2).
9. 🟡 **Mobile** — ✅ skill `fcl-mobile-api` cập nhật (§4.6 ChangeStatus/GetStatusLog, §6 status flow mới) + ✅ **prompt bàn giao** soạn xong `.claude/context/prompt-mobile-fcl-v2-changestatus.md` (self-contained: endpoint, ActionType, luồng lái xe 1/2/5, driverUpdate trước Hoàn thành, xử lý 400, nghiệm thu). ⬜ CÒN: đội mobile code theo prompt.
10. ⬜ Deploy: tắt API → build/publish → `ng build`.

---
## ▶ THIẾT KẾ GỐC — Workflow FCL v2 (giữ để tra cứu) — chốt 2026-07-06
Điều vận lập lệnh giao lái xe luôn → lái xe nhận → lái xe nhập chi phí/km/thông tin + Hoàn thành → điều vận Duyệt B1 (BỎ B2) → chốt. **Nối với thiết kế "3 loại chi phí" bên dưới** (lái xe nhập chi phí ở status 2 = chỗ nhập 3 loại phí).

**Luồng status mới:**
| Status | Nghĩa | Ai sửa | Tiến | Lùi |
|---|---|---|---|---|
| **1** | Đã giao lái xe | — | Lái xe **Nhận**→2 | Lái xe **Từ chối nhận** |
| **2** | Lái xe đã nhận | **Lái xe** (chi phí/km/thông tin) | Lái xe **Hoàn thành**→3 | — |
| **3** | Chờ duyệt | **Điều vận** (sửa chi phí/km) | Điều vận **Duyệt B1**→5 | Điều vận **Trả lại**→2 |
| **5** | Chờ chốt | (khóa) | Người chốt **Chốt**→6 | Người chốt **Trả lại**→3 |
| **6** | Đã chốt | (khóa) | — | — |

Đã chốt với anh (AskUserQuestion 2026-07-06): tạo lệnh=status 1 (**bỏ nháp**); trả lại: **cả 3** (lái xe từ chối nhận · điều vận trả lại lái xe 3→2 · người chốt trả lại 5→3); ở status 3 **điều vận sửa được** chi phí/km (lái xe hết sửa). **★ Phần status khởi tạo lúc tạo lệnh (=1) ANH tự sửa ở SQL `SP_DispatchOrderFCL_CreateWithTO` — em KHÔNG đụng.**

**Việc phải làm (FE/mobile — chưa code):**
- **Modal v2** (`modal-dispatch-order-fcl-v2`): bỏ nút **Gửi lệnh** (updateState 1) + **Duyệt B2** (`duyetB2()`); **đổi `duyetB1()` updateState(3)→(5)** + gating nút Duyệt B1 `status==2`→**`status==3`**; thêm nút **Nhận lệnh** (1→2) + **Hoàn thành lệnh** (2→3) cho lái xe; thêm 3 nút lùi (Từ chối nhận@1 · Trả lại lái xe@3→2 · Trả lại@5→3). Khóa nhập: lái xe sửa chi phí/km @status 2, điều vận @status 3, khóa ≥5 (nút Thêm tab Chi phí đang gate `status>=4` → đổi mốc mới). Ref nút hiện tại: html dòng ~1143-1161; ts `duyetB1`@1704 (updateState 3), `duyetB2`@1727 (4), `chotlenh`@1802 (6), `updateState`@1667.
- **List mới** (`dispatch-order-fcl-new`): viết lại `array` nhãn (ts dòng 64-74 đang lệch: 4=Duyệt B1/5=Duyệt B2) + `getStatusClass`/`rStatus` cho khớp (1 Đã giao·2 Đã nhận·3 Chờ duyệt·5 Chờ chốt·6 Đã chốt). `checkClosing` (status==5) GIỮ.
- ~~**BE/SP**: verify `SP_DispatchOrderFCL_UpdateState` generic~~ → **ĐÃ VERIFY 2026-07-10: KHÔNG generic**, hardcode transition bằng IIF lồng nhau ⇒ đã làm SP mới. ~~Còn: rà `driverUpdate` (lái xe nhập chi phí/km)~~ → **ĐÃ LÀM 2026-07-11** (mở khóa lái xe + lưu fee/etc + phân loại hóa đơn — xem Phiên 2026-07-11 mục 4). Còn: nhãn `rStatus` trong SP getPaging.
- **Mobile** (skill `fcl-mobile-api`): cập nhật mục status workflow (nhận 1→2, hoàn thành 2→3, từ chối).
- **Quyền từng transition (CHỐT 2026-07-06):** Nhận(1→2)/Từ chối nhận(1→lùi)/Hoàn thành(2→3) = **lái xe của lệnh** (driver-scope, không mã ERP riêng). Duyệt B1(3→5) + Trả lại lái xe(3→2) = **`FCL_ACCEPT`**. Chốt(5→6) + Trả lại(5→3) = **`FCL_CLOSING`**. Nguyên tắc: từ chối cùng mã quyền với hành động duyệt của bước đó. ⚠ Lệnh FCL cũ: Duyệt B1 KHÔNG gate quyền; Duyệt B2 = FCL_ACCOUNT; `FCL_ACCEPT` khai trong TS nhưng đang dead → **verify FCL_ACCEPT có trong ActionInFunctions của FCL + grant cho role điều vận chưa**, nếu chưa phải soạn grant SQL.

**★ LỊCH SỬ TRẠNG THÁI + TỪ CHỐI (chốt 2026-07-06):** hiện chỉ có 1 field `feedback` trên header (ghi đè mỗi lần) + cờ `isDeny` → mất lịch sử, không phân biệt ai từ chối. Chốt với anh: **audit log TOÀN BỘ chuyển trạng thái**, lý do **nhập tự do** (bắt buộc khi từ chối).
- **Bảng mới `Tbl_DispatchOrderFCLStatusLog`** (append mỗi lần đổi status): `Id, RefNo, ActionType TINYINT (Nhận/Hoàn thành/Duyệt B1/Chốt/TC-lái xe/TC-điều vận/TC-người chốt), FromStatus, ToStatus, IsReject BIT, Reason NVARCHAR(500) (bắt buộc khi IsReject=1), ActionBy UniqueIdentifier, ActionByName NVARCHAR(150), CreatedDate`. Phân biệt điều vận vs người chốt qua ActionType + FromStatus (reject từ 3=điều vận, từ 5=người chốt).
- **Cách ghi (additive, KHÔNG đụng `updateState` cũ):** endpoint mới `POST /api/DispatchOrderFCL/ChangeStatus` (RefNo, ActionType, Reason — **KHÔNG có ToStatus**, SP tự suy từ ActionType) → SP `SP_DispatchOrderFCL_ChangeStatus` (1 transaction: INSERT log + UPDATE status + chốt dầu). Modal v2 đổi MỌI nút workflow sang gọi endpoint này (nút từ chối mở modal nhập lý do trước). Old FCL giữ `updateState`. +`SP_DispatchOrderFCLStatusLog_GetByRefNo` cho timeline. Giữ `feedback`=lý do gần nhất để hiển thị nhanh, nguồn chuẩn = bảng log.
- **UI:** modal lệnh thêm section **"Lịch sử lệnh"** timeline (dòng từ chối tô đậm + lý do); list badge lần từ chối gần nhất. 3 nút lùi truyền đúng ActionType.
- ~~**SQL mới cần soạn**~~ → ✅ **XONG 2026-07-10**: `Migration_FCLStatusLog_20260710.sql` (anh đã chạy bản đầu; bản có `@EmployeeId` chờ chạy lại).

## ▶ THIẾT KẾ — 3 loại chi phí lái xe nhập vào lệnh FCL (v2) + theo dõi hóa đơn — ĐÃ CHỐT HƯỚNG, chờ soạn SQL (2026-07-06)
Lái xe nhập chi phí vào lệnh FCL, **3 loại** (phí cấu hình qua JSON để rút gọn danh sách phí lái xe phải chọn):
1. **Không hóa đơn** (vd luật, nâng hạ) — chỉ số tiền.
2. **Chi hộ — chỉ phiếu thu** — số tiền + số phiếu thu; hóa đơn **bổ sung sau** (theo dõi).
3. **Chi hộ — có hóa đơn** — lái xe nhập luôn thông tin HĐ.
Nền tảng: **cả mobile + web** (chung data/SP; mobile ghi qua API). Chi hộ→debit thu lại khách: **để sau**.

**UI CHỐT (AskUserQuestion 2026-07-06) — Cách C: 1 bảng tổng hợp + modal thêm/sửa ĐỘNG theo loại phí** (KHÔNG 3 tab, KHÔNG inline cột động). Mở rộng CHÍNH tab **"Chi phí"** sẵn có trong `modal-dispatch-order-fcl-v2` (bảng `entity.listFee`, KHÔNG đẻ tab mới):
- **Bảng = read-only tóm tắt**: Loại phí · 🏷️ Badge chứng từ (xám Không HĐ/vàng Chi hộ·Phiếu thu=**"Nợ hóa đơn"**/xanh Chi hộ·Có HĐ) · Số tiền · Trạng thái HĐ (—/Nợ HĐ/Đã có HĐ) · [Sửa][Xóa].
- **Nút "Thêm chi phí" → mở modal nhỏ ĐỘNG**: chọn phí (ng-select, nguồn lọc theo config) → badge + form TỰ đổi theo `docType`: loại 1 chỉ số tiền+ghi chú; loại 2 thêm số phiếu thu + **hạn bổ sung HĐ**; loại 3 hiện block hóa đơn (Số HĐ/Ngày/NCC/MST/VAT). Lưu → append/replace 1 dòng bảng. Sửa dòng = mở lại modal đó. → lái xe KHÔNG tự phân loại; phức tạp dồn vào 1 form; hợp cả mobile + web.
- **Theo dõi HĐ về sau ("nợ hóa đơn"):** loại 2 sinh ở `InvoiceStatus=1 (Nợ HĐ)` + `InvoiceDueDate` (hạn bổ sung chứng từ — báo cáo #7); kế toán lọc gom mọi dòng "Nợ HĐ" xuyên các lệnh (pattern **F043 PendingInvoice**), cảnh báo quá hạn → mở lại modal điền HĐ → chuyển "Đã có HĐ".

**Data model — CHỐT Cách C (TVP V2), KHÔNG đụng old FCL:**
- ⚠ `@ListFee` đi qua **TVP `TypeDispatchOrderFCLFee` DÙNG CHUNG** bởi 5 SP: old (`SP_DispatchOrderFCL_Create/_Update/_UpdateEtcFee`) + new (`_CreateWithTO/_UpdateWithTO`). Bảng vật lý: `DispatchOrderFCLFee` (10 cột, verify read-only 2026-07-06).
- Loại A (sửa TVP chung → recreate 3 SP cũ ~23KB verbatim) **BỎ** vì rủi ro legacy. Chọn **C**: tạo TVP V2 riêng cho path mới (giống tiền lệ `TypeDispatchOrderFCLEtcV2`).
- **SQL (1 file, chưa soạn):** (1) `ALTER TABLE DispatchOrderFCLFee ADD` 8 cột NULL: `DocType TINYINT, ReceiptNo NVARCHAR(50), InvoiceNo NVARCHAR(50), InvoiceDate DATE, SupplierName NVARCHAR(255), SupplierTaxCode NVARCHAR(30), InvoiceStatus TINYINT, InvoiceDueDate DATE` (hạn bổ sung HĐ cho "nợ hóa đơn"; tiền tái dùng Cost/Vat/TotalCost, KHÔNG cột tiền mới). (2) `CREATE TYPE TypeDispatchOrderFCLFeeV2` = 10 cột cũ + 8 cột mới. (3) DROP+CREATE **CHỈ** `SP_DispatchOrderFCL_CreateWithTO` + `_UpdateWithTO`: đổi `@ListFee` sang V2 + thêm 7 cột vào INSERT (Create dòng 209) / MERGE UPDATE SET + INSERT (Update dòng 121). (4) KHÔNG đụng: type cũ, 3 SP cũ, bảng luồng old.
- **Đồng bộ 1 lần SQL+BE+FE** (contract TVP V2). **BE (chỉ path v2):** thêm 7 field vào 2 projection `listFee` trong `CreateWithTOAsync`(~dòng 54)+`UpdateWithTOAsync`(~dòng 290/423) của `DispatchOrderFCLRepository.cs`; extend model `DispatchOrderFee`. Projection old (Create/Update/UpdateEtcFee) GIỮ NGUYÊN. **FE (chỉ modal v2):** tab Chi phí thêm badge + form HĐ + status; model +field; `loadFee` lọc theo config.

**CHỜ ANH CHỐT NỐT (mục 4 — cấu hình phí):** JSON qua **API** (đã chọn). Nguồn: **bảng `Tbl_DispatchOrderFCLFeeConfig`** (FeeId, DocType, DefaultVatRate, DisplayOrder, IsActive) + `SP_..._GetAll` + endpoint GET — HAY **file JSON tĩnh trên server**? → chưa chốt.

**Bước tiếp khi làm:** (1) anh chốt mục 4 → (2) soạn file `.sql` (skill deltasoft-sql-migration) trình duyệt → (3) chạy → (4) BE 2 projection+model → (5) FE tab Chi phí → (6) endpoint config. Đồng bộ deploy.
Scratchpad có sẵn định nghĩa 2 SP: `sp_createwithto.sql`/`SP_DispatchOrderFCL_CreateWithTO.sql` + Update tương ứng. Đọc DB read-only: `.NET SqlClient qua PowerShell` (sqlcmd vướng width flag) — CS trong appsettings.json (`delta.erp`).


## ▶ Draft — SỬA nháp trong ERP trước khi promote (5 modal) — code xong, chờ redeploy API + ng build (2026-07-02)
Chi tiết: done.md section đầu. Người duyệt sửa dữ liệu nháp ngay trong ERP (nút **"Sửa nháp"** mở khóa form vàng → **"Lưu nháp"** ghi ngược draft, chưa promote) rồi mới "Xác nhận chuyển sang ERP". **KHÔNG SQL mới** (dùng `draft.SP_DraftEntries_Update` sẵn có, `@UpdatedBy=NULL`). BE endpoint `POST /api/draft/updateDraft`. Áp cho cả 5 modal: Lô thường/Canon/PCCV(Workflow)/Thanh toán/Debit. Gate nút Sửa theo quyền ERP `*_UPDATE`. Guard `if(_isDraftView)return` chặn Enter-submit tạo phiếu thật.
1. ⬜ **Tắt API** → `dotnet build`/publish → chạy lại (khóa DLL). BE build đã 0 error.
2. ⬜ `ng build` + deploy FE (tsc sạch) → test E2E:
   - Mở nháp từng loại → **Sửa nháp** (form mở khóa, vẫn nền vàng) → đổi field + chi tiết → **Lưu nháp** → toast "Đã lưu nháp", list refresh, mở lại thấy số đã sửa.
   - Sau khi sửa → **Xác nhận chuyển sang ERP** tạo phiếu thật đúng số liệu đã sửa; idempotent.
   - User KHÔNG có `*_UPDATE` → KHÔNG thấy nút "Sửa nháp" (chỉ xem + duyệt).
   - Nhấn Enter khi đang sửa nháp KHÔNG tạo phiếu thật.

## ▶ Draft view + PROMOTE ERP (Payment / Debit / Workflow) — code xong, chờ redeploy API + ng build (cập nhật 2026-07-01)
Chi tiết: done.md 2 section đầu. Xem nháp trong ERP = reuse chính modal chi tiết thật + nền vàng, KHÔNG đẻ modal mới. Payment→`modal-payment-detail`, Debit→`modal-debit-notes`, Workflow→`modal-workflow`. Promote = endpoint `AddFromDraft`/`PromoteFromDraft` clone Shipment (idempotent, GetForPromote+MarkPromoted generic, KHÔNG SQL mới).
1. ⬜ **Redeploy API** (BE mới: `PaymentsController.AddFromDraft` + `DebitNoteController.AddFromDraft`, đều inject `IDraft`) → **tắt API đang chạy** rồi build (khóa DLL). BE build đã 0 error.
2. ⬜ **build + deploy ERP FE** (tsc sạch) → test:
   - list Payment/Debit: click "Nháp #" mở modal vàng read-only đúng phiếu (header + bảng chi tiết);
   - nút **"Xác nhận chuyển sang ERP"** ở Payment + Debit → tạo phiếu/debit thật + nháp biến mất + reload; bấm 2 lần KHÔNG tạo trùng (idempotent);
   - list Workflow "Xem nháp" mở modal vàng + "Xác nhận chuyển ERP" tạo job thật.
3. ⬜ **Verify BE `POST /api/Workflow/PromoteFromDraft`** đã deploy chưa (endpoint workflow từ phiên trước).
   Ghi chú: validate lúc promote để MINIMAL (giống Shipment) — nếu muốn siết theo Create thật (check ngày doanh thu / job khóa) thì báo bổ sung.

## ▶ FIX — Nút CHỐT LỆNH ở list FCL (cũ + mới) — FE xong, chờ ng build (2026-07-06)
Chi tiết: done.md 2 section đầu. **List cũ**: nút CHỐT LỆNH theo dòng đổi gate `account_permission`(FCL_ACCOUNT)→`closing_permission`(FCL_CLOSING). **List mới** (`dispatch-order-fcl-new`): bổ sung nút Chốt lệnh hàng loạt (toolbar, `appPermission FCL/CLOSING`) + nút theo dòng (cột Tác vụ, `closing_permission && status==5`) — trước đó thiếu hẳn dù logic đã có. **Anh cần:** ⬜ `ng build` + deploy → test cả 2 list, user FCL_CLOSING thấy nút.

## ▶ FIX — List FCL công ty nuốt lệnh thầu phụ (BValue non-nullable) — BE 1 dòng, chờ deploy (2026-06-27)
Chi tiết: done.md section đầu. `getPaging` controller truyền thẳng `obj.BValue` (bool không nullable, default false) → SP `@IsSubcontractors=0` → loại lệnh thầu phụ khỏi list công ty. Fix: map `false→null` (`obj.BValue ? true : (bool?)null`). **Anh cần:** ⬜ deploy API → list FCL công ty view lại được lệnh thầu phụ.

## ◽ Skill nội bộ — 2 ứng viên còn để dành (tùy chọn, làm khi bắt đầu phần đó) (2026-06-26)
Đã có 9 skill nội bộ (xem done.md 2026-06-26). 2 cái nên viết tiếp khi chạm tới: **`deltasoft-advance-payment`** (bản đồ module Tạm ứng/TT — dọn đường refactor lớn P0–P5, rút từ 2 memory `project_advance_payment_redesign` + `reference_advance_payment_module`) và **`deltasoft-draft-site`** (kiến trúc site nháp: 3 process, token aud=draft, promote, JSON envelope). Dùng `skill-creator` (đã cài global). Không gấp.

## ▶ Thầu phụ — tab "Lệnh FCL" (FCL legacy thầu phụ) trong trang thực hiện lệnh thầu phụ — BE+FE xong, chờ chạy SP + deploy + test (2026-06-25)
Chi tiết: done.md section đầu. Bổ sung tab 2 "Lệnh FCL" vào `subcontractors-dispatch-order` = FCL legacy (`IsLegacy=1`) của thầu phụ (`IsSubcontractors=1`). Scope: list + thực hiện (nhận lệnh), KHÔNG tạo/sửa. FCL mới (v2) chưa làm — không đụng.
- BE additive: `GetAll` + controller `getPaging` thêm lọc thầu phụ qua **`obj.BValue`** (không thêm field envelope) + `supplierId=ShippingUnitId`. FE service map `isSubcontractors`→`bValue`, `supplierid`→`item.shippingUnitId`.
- FE: tabset 2 tab, **bộ lọc tách riêng** (`*Fcl` + `listSupplierFcl`); tab thường load trong `ngOnInit`, tab FCL load qua `(selectTab)`. Modal chung `modal-perform-fcl` + `@Input() subcontractorMode` → chỉ hiện nút "Nhận lệnh" (status==1).

**Anh cần:**
1. ✅ **XONG** — verify 2026-07-24: `SP_DispatchOrderFCL_GetAll` có đủ 9 param, gồm `@IsLegacy BIT`, **`@IsSubcontractors BIT`**, **`@SupplierId INT`** (modify 07-07 22:31).
2. ⬜ Deploy API + build FE.
3. ⬜ Test: tab "Lệnh FCL" thầu phụ ra đúng list (FCL legacy + thầu phụ), lọc NCC/ngày độc lập tab thường; mở lệnh status Gửi lệnh chỉ có nút "Nhận lệnh"; **list FCL công ty vẫn chạy bình thường**.

## ▶ Garage API — endpoint danh mục Nhân viên — BE only additive, chờ deploy (2026-06-25)
Thêm `POST /api/Garages/GetEmployees` vào GaragesController (chi tiết done.md). Tái dùng `_employee.GetbyAll()`, lọc Status, **trả full trường Employee** (bỏ projection cắt trường — chốt 2026-06-27). KHÔNG đụng SP/DB.
- **Anh cần:** ⬜ deploy API → app garage gọi `GetEmployees` (header `Api-Key`) lấy full field NV. Báo nếu cần lấy cả NV nghỉ (bỏ filter Status).

## ★★ Quản lý quỹ & thanh toán (Quy trình July 6 2026) — MỞ RỘNG từ June 25, đang gom yêu cầu → SRS, CHƯA CODE (2026-07-09)
Tài liệu mới `NewAPI/docs/Quy trình quản lý quỹ và thanh toán_July 6 2026.docx` **mở rộng phạm vi** từ "Tạm ứng/Thanh toán" (June 25) lên "Quản lý quỹ": 8 quy trình, 3 rổ nợ, ghi chép đối ứng (double-entry), 5 mục đích chi + đặt cọc/phiếu thu/phiếu chi. Đặt cọc (N1) = **ContBets** ở PM cũ.
- **Bộ câu hỏi làm rõ** đã soạn: [quan-ly-quy-clarification-questions.md](quan-ly-quy-clarification-questions.md) (11 mục A–K, phân tích Cũ/Mới + đánh dấu blocker 🔴). Bản .docx trình người ra YC: `NewAPI/docs/Bo cau hoi lam ro - Quan ly quy va thanh toan (July 6).docx`.
- **✅ Gỡ blocker A2 — Phụ lục JobID** đã nhận: `NewAPI/docs/JOBID.docx` (memory `reference_jobid_appendix`). Phân loại JobID **nghiệp vụ N01–N11** (theo loại hình lô) vs **kế toán K01–K07** (hàng tháng/chi nhánh/nhóm phí cấp 1) + 3 cơ chế thoát **DK05 / Thẻ tài sản / mã nhân viên**.
- **Phân tích JobId cũ ↔ mới** (đã làm, verify từ DB): JobId ERP hiện = `S+BranchCode+YY+MM+RIGHT(CustomerCode,5)+seq5` (SP `SP_Shipment_CreateNew`), **1 loại/lô, KHÔNG mã hóa loại hình**, sinh mọi chi nhánh (6). GAP lớn: (1) thêm họ **JobID kế toán** hoàn toàn mới; (2) chuẩn hóa `SHIPMENT_T02` (~22 mục lộn xộn) → **N01–N11**; (3) chỉ 3 pháp nhân tạo JobID (HN/HCM=SG/VT) vs 6; (4) quyết định **có nhúng mã N vào chuỗi hay thêm cột `JobIDType`** (tránh đụng SP lõi). Câu hỏi để ngỏ cho người ra YC: bắt buộc nhúng mã N vào chuỗi JobId không.
- **CÒN thiếu (phụ lục khác chưa có):** phân quyền khởi tạo JobID · hạn mức tạm ứng · ghi chép đối ứng (bút toán Nợ/Có) · phân quyền duyệt chi tiết.
- **Bước tiếp:** người ra YC trả lời bộ câu hỏi → **viết SRS** (bắt buộc trước khi code) → duyệt → code. Kế hoạch kỹ thuật nền: [advance-payment-redesign-plan.md](advance-payment-redesign-plan.md) (P0→P5, phương án SP mới song song không sửa SP cũ). Memory `project_advance_payment_redesign`.

## ★ Tái thiết kế Tạm ứng/Thanh toán (Quy trình June 25 2026) — KẾ HOẠCH XONG, CHƯA CODE (2026-06-25)
Kế hoạch + giải pháp kỹ thuật đầy đủ: [advance-payment-redesign-plan.md](advance-payment-redesign-plan.md) (gap verify từ source + 6 phase P0→P5 + phương án "tiến hóa có kiểm soát"). Memory `project_advance_payment_redesign`. Nguồn: `NewAPI/docs/Quy trình Tạm ứng  Thanh toán_June 25 2026.docx`. **← đã được July 6 mở rộng (mục ★★ trên).**
- **P0** Nhóm phí (GroupFeeCode Lv1) trên Tạm ứng + rule kê khai theo nhóm — nền tảng, làm trước.
- **P1** Hạn mức enforce + Thời hạn TƯ + khóa quá hạn + gia hạn. **P2** TT đối ứng N tạm ứng + auto phiếu chi/thu + duyệt theo nhóm. **P3** Nợ HĐ đầy đủ rule. **P4** Phiếu chi/thu Thủ quỹ + chặn quỹ thiếu. **P5** Bút toán đối ứng + báo cáo (workshop KT, spec chưa chốt).
- **Anh cần**: chốt thứ tự ưu tiên + 7 điểm để ngỏ (mục 5 trong plan) → em đọc SP/schema liên quan, soạn SQL trình duyệt cho phase đầu.

## ▶ Draft Site — chuẩn hóa ngày draft-web + fix datepicker trống — draft-web ĐÃ deploy, chờ deploy ERP + test (2026-06-24)
Chi tiết: done.md section đầu. 3 nhóm fix FE-only (KHÔNG đụng BE/SQL): (1) helper `core/date-util.ts` parse đa định dạng cho 5 list; (2) shipment/canon form lưu `dd/MM/yyyy`(+`HH:mm:ss`) + ERP `_draftDate` thêm `DD/MM/YYYY` để promote đọc được; (3) **gốc rễ datepicker trống** = `ngx-daterangepicker-material` dùng `dayjs/esm` riêng → `toModel`/`toTimeModel` 5 form trả **CHUỖI** đúng locale (không phải object dayjs). Memory `reference_draftweb_daterangepicker_dayjs_esm`.

**Anh cần:**
1. ✅ draft-web ĐÃ deploy → test: mở sửa nháp PCCV (2 ô Thời gian dự kiến/Hoàn thành + đóng/trả hàng) + lô/canon/debit/TT → datepicker hiện đúng ngày giờ; list ra `dd/MM/yyyy`; tạo nháp mới → payload lưu `dd/MM/yyyy`.
2. ⬜ **build + deploy ERP** (web-app-update) → màn xem nháp / **promote** (modal-shipment/modal-job-canon) đọc được định dạng `dd/MM/yyyy` mới + tương thích nháp cũ `YYYYMMDD`. Test promote 1 nháp lô/canon → ngày trên job thật đúng.
3. ⬜ (nếu thấy lệch) 2 chỗ hiện ngày THÔ từ nguồn ERP CHƯA bọc helper: cột "Ngày" trong `modal-list-advance` + cột `invoiceDate` bảng chi phí debit — báo để bọc `formatDateVN`.

## ▶ PendingInvoice (F043) list — icon loading + fix vạch đỏ editor — FE only, chỉ cần `ng build` (2026-06-23)
2 chỉnh nhỏ FE/editor (chi tiết done.md):
1. **Loading khi tải list**: cờ `loading` + overlay spinner phủ bảng + spinner nút tìm + ẩn dòng "Không có HĐ" lúc load. (List vẫn load-all `pageSize 99999` client-side → lâu hơn màn khác; chỉ thêm loading, chưa đổi sang server-paging.)
2. **Fix ts2322 đỏ ở editor**: `.vscode/settings.json` +`"js/ts.implicitProjectConfig.strictNullChecks": false` (chỉ editor, không đụng build). Hiệu lực sau "Restart TS Server".

**Anh cần:** ⬜ `ng build` FE (gộp luôn với các mục F043 FE-only bên dưới); KHÔNG đụng BE/SQL.

## ▶ PendingInvoice (F043) — modal AI bỏ "Gán cho" + auto Lô/CV theo role, link file S3, đổi tên thẻ NCC/KH — FE only, build 0 lỗi, chỉ cần build lại FE (2026-06-22)
Nối tiếp mục dưới (cùng ngày). 3 chỉnh FE-only, KHÔNG đụng BE/SQL (BE đã upload S3 + trả `PathFileS3` sẵn):
1. Modal đọc HĐ AI: **bỏ nhãn + radio "Gán cho"**; phí không cần job → ẩn hẳn vùng gán; CHỈ nhóm **trả hộ** hoặc **trả hộ nhóm bán hàng** (`salesSubType==='reinvoice'`) mới gán → **tự quyết** Lô/CV theo role (`OPS*`→Công việc, `CS*`→Lô hàng), bỏ bước chọn tay.
2. **Link file gốc từ S3** (list + modal chi tiết): `fileUrl` ưu tiên `environment.s3BaseUrl + pathFileS3`, fallback local + nhãn "(local)". Thêm `s3BaseUrl` vào cả `environment.ts` + `.prod.ts`.
3. **Đổi tên thẻ** ở cả 2 modal (detail + đọc AI): "Nhà cung cấp"→"**Đơn vị phát hành hóa đơn**", "Khách hàng"→"**Đơn vị thanh toán**" (chỉ text, binding giữ nguyên).

**Anh cần:** ⬜ chỉ `ng build` FE (đã build 0 lỗi), KHÔNG có thay đổi BE/SQL. Test: list + modal chi tiết mở file gốc bằng URL S3 (xem được không cần server public); modal AI không còn bước chọn Lô/CV (tự ẩn/tự quyết theo nhóm phí + role); 2 thẻ đổi đúng tên.
- ⚠️ HĐ cũ trước khi BE bật upload S3 (hoặc S3 upload lỗi, `pathFileS3=null`) → link rơi về local + nhãn "(local)", dev vẫn không mở được. Chỉ HĐ mới có S3 key mới xem mọi nơi.

## ▶ PendingInvoice (F043) — Xem/sửa chi tiết HĐ + nhóm phí 05/06 + CS-OP mặc định — FE build 0 lỗi, BE compile OK, chờ 1 SQL + deploy + test (2026-06-22)
3 yêu cầu anh chốt:
1. **Xem chi tiết hóa đơn từ list** (trước chưa có nút): thêm nút 👁 mỗi dòng → modal MỚI `modal-pending-invoice-detail` (tái dùng bố cục thẻ màu của modal đọc AI: NCC xanh dương / KH xanh lá / HĐ vàng / tra cứu tím). **Người tạo (hoặc Admin) sửa được** khi `Status=0`: nút "Sửa" → ô nhập + bảng line items thêm/xóa/sửa (SL×đơn giá tự tính) → Lưu.
   - BE: endpoint MỚI `POST /api/pendingInvoice/UpdateInvoice` (gate F043 UPDATE) — chặn quyền (`row.CreatedBy==userId` hoặc role Admin), chỉ `Status=0`, tái dùng `_context.Update` (SP_PendingInvoice_Update cũ, KHÔNG tạo SP mới; KHÔNG đụng GroupFee/Job), tự check trùng lại. Token gửi 0 (không cộng dồn khi sửa tay).
   - FE: `pending-invoice.service.update()`; component `modal-pending-invoice-detail` (ts/html/css/module); list wire nút 👁 + lazy-mount + reload sau lưu.
2. **Nhóm phí cấp 1**: đổi `05` "Chi phí khác" → **"Chi phí công cụ dụng cụ"**; thêm `06` = **"Chi phí khác"**. (DB thực tế đang có 01-05, 05=Chi phí khác → đổi tên + thêm 06; KHÔNG migrate 4 Payment cũ gắn 05 vì là nháp.) FE modal AI: `sortLvl1Priority` thêm bậc "công cụ" trước "khác".
3. **Modal đọc HĐ — gán mặc định theo bộ phận (suy từ Role)**: role bắt đầu `OPS*` → mặc định **Công việc**; `CS*` → **Lô hàng**; còn lại → Lô hàng. Vẫn đổi tay được (`defaultAssignTypeByRole()` trong `show()`).

**Anh cần:**
1. ✅ ĐÃ CHẠY (2026-06-24) `NewAPI/migrations/Migration_FeeCodes_AddGroup0506_20260622.sql` (đổi tên 05 + thêm 06, idempotent, chỉ master data).
2. ⬜ Stop IIS Express → deploy API mới (controller +UpdateInvoice) + `ng build` FE (đã build 0 lỗi).
3. ⬜ **Test E2E:**
   - List HĐ AI: nút 👁 mở modal chi tiết màu giống đọc AI; người tạo thấy nút "Sửa" → sửa NCC/KH/HĐ/tiền/line items → Lưu → list reload; người KHÁC không có nút Sửa; HĐ đã dùng cho Payment (Status≠0) không sửa được.
   - Nhóm phí: modal đọc HĐ dropdown Cấp 1 có "05 Chi phí công cụ dụng cụ" + "06 Chi phí khác", thứ tự …đầu tư→công cụ→khác.
   - Bộ phận: login role CS → mặc định radio "Lô hàng"; role OPS → mặc định "Công việc"; vẫn đổi tay được.
   - ⚠️ Role map dùng tiền tố `CS*`/`OPS*`; role `OCS` hiện rơi vào "còn lại"=Lô hàng. Nếu cần OCS=Công việc hoặc map khác → báo để chỉnh `defaultAssignTypeByRole()`.

## ▶ PendingInvoice (F043) — REVISION list Hóa đơn AI: bỏ nhóm cấp 2 + filter cột + cột JobId/KH + sort lại dropdown — FE build 0 lỗi, chờ chạy 1 SQL + deploy + test (2026-06-21)
FE đổi (build sạch): list `pending-invoice` group **chỉ Cấp 1** (bỏ tầng Cấp 2 "Chưa phân nhóm cấp 2"); thêm **hàng filter từng cột** (File/NCC/MST/Số HĐ/Mẫu/Mã tra cứu/JobId/KH/Người upload, client-side); thêm **2 cột** Lô/Công việc (JobId, badge tím) + Khách hàng (mã-tên). Modal "Đọc hóa đơn AI" sort dropdown Cấp 1 lại theo Phụ lục: **trả hộ → hàng bán → quản lý chung → đầu tư → khác** (`sortLvl1Priority`). BE: `PendingInvoiceViewModel` +`AssignCustomerCode/AssignCustomerName`.

**Modal "Đọc hóa đơn AI" cũng đổi (build 0 lỗi):**
- Layout: row-gap nhỏ lại (bớt khoảng trống nhóm↔Job); hàng **Công việc + Job chia đôi** (`gf-assign-row`/`gf-col` 50%). Gán theo **Công việc** → hiện Công việc TRƯỚC rồi Job; gán theo **Lô hàng** → ẩn ô Công việc, chỉ còn Job.
- **Điều kiện bắt buộc gán Lô/CV** (thay vì luôn bắt buộc): nhóm **trả hộ**, HOẶC nhóm **hàng bán (02) + chọn "Chi phí trả hộ xuất lại hóa đơn cho khách"**. Nhóm khác → KHÔNG bắt buộc.
- Nhóm **hàng bán (02)** hiện thêm radio **Loại chi phí hàng bán**: `reinvoice` (trả hộ xuất lại HĐ cho khách) | `other` (hàng bán khác). Bắt buộc chọn 1 trước upload. Snapshot nhãn lưu vào `subFeeName` (subFeeCode vẫn NULL) để truy vết — **chưa có cột riêng**; nếu cần lưu mã/cột riêng + báo cáo theo loại này thì báo để thêm SQL.

**Anh cần:**
1. ✅ ĐÃ CHẠY (2026-06-24) `NewAPI/migrations/Migration_PendingInvoice_GetPaging_CustomerJoin_20260621.sql` — `CREATE OR ALTER SP_PendingInvoice_GetPaging` LEFT JOIN `ShipmentId→Shipment→Customer`, trả thêm `AssignCustomerCode/AssignCustomerName`. Logic filter/paging giữ NGUYÊN.
2. ⬜ Stop IIS Express → deploy API mới (ViewModel +2 prop) + `ng build` FE (đã build 0 lỗi).
3. ⬜ **Test E2E:** list chỉ còn group Cấp 1; gõ filter từng cột lọc đúng; cột JobId hiện badge + cột KH hiện "mã - tên" của Lô/CV đã gán; modal dropdown đúng thứ tự trả hộ→hàng bán→quản lý chung→đầu tư→khác; chọn nhóm trả hộ bắt buộc Lô/CV; nhóm 02 hiện 2 lựa chọn + chỉ `reinvoice` mới bắt buộc Job.

## ▶ PendingInvoice (F043) modal đọc HĐ — gán Lô/Công việc + picker SP mới — FE+BE build 0 lỗi, ĐÃ chạy SQL, chờ deploy + test (2026-06-19)
Chi tiết: done.md + plan `rustling-exploring-wilkes.md`. Quyết định chốt: Công việc = Workflow (PCCV); gán cấp **batch**, chỉ lưu PendingInvoice (không sang Payment); không chặn quyền.

**Anh cần (theo thứ tự):**
1. ✅ ĐÃ CHẠY (2026-06-21) `NewAPI/migrations/Migration_PendingInvoice_JobShipment_20260619.sql` — ALTER `Tbl_PendingInvoice` +`JobId/ShipmentId/WorkflowId`; DROP+CREATE `SP_PendingInvoice_Create` (tái tạo y thân bản SubFee 06-15 + 3 param mới).
2. ✅ ĐÃ CHẠY (2026-06-21) `NewAPI/migrations/Migration_Workflow_GetForPicker_20260619.sql` — `SP_Workflow_GetForPicker` MỚI (KHÔNG đụng GetPagingByOp/ByCs_New). Lọc `JobAssignedUserId=@UserId` + `Shipment.IsFinish=0`.
3. ⬜ Stop IIS Express → deploy API mới + `ng build` FE.
4. ⬜ **Test E2E:**
   - Radio **Gán cho**: chọn **Lô hàng** → nút 🔍 ở ô Job; chọn **Công việc** → ô Job **disable + ẩn 🔍**, hiện ô **Công việc + 🔍**; Job/Công việc xuống hàng riêng.
   - Picker Công việc: chỉ hiện CV **mình được giao thực hiện** + lô **chưa khóa**; bảng 7 cột + dòng filter cột; nhóm theo KH; chọn 1 → fill jobId/shipmentId/workflowId.
   - Chưa chọn đối tượng → **không cho upload**; chọn xong + showReview tắt → auto-save. Kiểm DB `Tbl_PendingInvoice`: bản ghi mới có `JobId`+`ShipmentId` (+`WorkflowId` khi gán CV); `SubFeeCode`=NULL.

**⚠️ Còn để ngỏ:** picker Công việc scope `JobAssignedUserId=@UserId` (chỉ CV người đăng nhập **thực hiện**). Nếu kế toán cần thấy CV của cả phòng/nhóm hoặc lô đã hoàn thành → báo để nới điều kiện trong `SP_Workflow_GetForPicker`.

## ✅ Draft — Lọc chi nhánh (ERP) + Site nháp hiện JobId/ShipmentId sau promote — XONG, ĐÃ DEPLOY (2026-06-19)
SQL chạy + verify DB; 4 build sạch; user đã build + deploy. Chi tiết: done.md section đầu.
- YC1 (draft-web hiện JobId/shipmentId): SQL `DraftAPI/Migration_DraftSite_ShowPromotedRef_20260618.sql` + DraftAPI model + draft-web `shipment-list`/`canon-job-list`.
- YC2 (lọc chi nhánh, mọi user kể cả admin): SQL `NewAPI/migrations/Migration_DraftErp_BranchFilter_20260618.sql` + ERP BE (model→interface→repo→controller) + ERP FE (`draft.service` + 2 list truyền `branchId`).
- **Đã chốt** câu hỏi "list nháp biến mất": KHÔNG phải bug (dải ngày 7 ngày + quyền xem theo NV `targetEmployeeId`); nay bồi thêm filter chi nhánh.

## ▶ FCL cung đường phát sinh — fix nhỏ FE (2026-06-18)
Chi tiết: done.md. Tất cả thay đổi FE (build 0 lỗi); chỉ phần nhãn điểm cần 1 SQL.

**Anh cần:**
1. ⬜ `ng build` + deploy FE → mở modal **Thêm cung đường phát sinh** ở lệnh FCL: kiểm field **Tải trọng** đã hiện + có dữ liệu (hoặc báo đỏ nếu xe chưa cấu hình định mức); modal rộng 860px đọc địa chỉ rõ.
2. ✅ ĐÃ CHẠY (2026-06-21) `Migration_GetAllLocations_AddName_20260618.sql` (+cột Name cho `SP_GetAllLocations`) → picker điểm hiện **"Tên - Địa chỉ"** cho cảng/bãi.

## ▶ Dầu — Reason + Dầu máy phát FCL + Chốt dầu 2-bucket — BE+FE XONG (build 0 lỗi), chờ chạy 2 SQL + deploy + test E2E (2026-06-17)
Chi tiết thiết kế + thay đổi: done.md section đầu + memory `project_fuel_redesign_reason_generator`.

**Anh cần (theo thứ tự):**
1. ✅ ĐÃ CHẠY (2026-06-19) `Migration_DriverFuelApproval_Reason_SPs_20260617.sql` — verify cả `SP_DriverFuelApproval_Create` + `_Update` đã có `@ReasonId`/`@ReasonName`. Lỗi "too many arguments" đã hết.
2. ✅ ĐÃ CHẠY (2026-06-21) `Migration_FCL_GeneratorFuel_20260617.sql` (đã thêm `SP_DispatchOrderFCL_GetGenerator`; idempotent — ADD cột đã có sẽ skip).
3. ⬜ Deploy API mới + `ng build` FE (Stop IIS Express trước khi build BE vì lock Common.dll).
4. ⬜ **Test E2E:**
   - Phiếu **Tạm ứng dầu** (Type=0): nhãn đổi đúng, dropdown **Lý do** (FA01–04) bắt buộc, lưu/đọc lại đúng. Phiếu **Cấp dầu chung** (Type=1): dropdown **Loại hình** (FC01–03).
   - Lệnh **FCL**: khối Dầu máy phát — nhập giờ/nhiệt độ/định mức → "Dầu MP" tự tính; bấm **Lưu** (sau khi lệnh đã có refNo) → đọc lại lệnh thấy số liệu; tổng dầu lệnh = định mức + máy phát.
   - **Chốt dầu**: tải candidate → thấy phiếu tạm ứng (source 1, cột Lý do) + lệnh định mức (source 2/3) + máy phát (source 5); bảng tổng **2 bucket** Vận hành/Máy phát + dòng TỔNG; net **có dấu** (đỏ trừ lương / xanh trả tiền). Đối chiếu FA02 → vào bucket Máy phát.
   - **Lưu ý khi test**: 2 dòng định mức (source 3) + máy phát (source 5) của **cùng 1 lệnh FCL** nên tick/bỏ cùng nhau (duyệt set FCL.IsSummarized khi có source 3 HOẶC 5).

**Còn để ngỏ (nếu test phát sinh):** ràng buộc UI ép source 3+5 cùng lệnh đi đôi; báo cáo phân tách dầu máy phát; mẫu in phiếu Tạm ứng có lý do.

### ➕ Bổ sung dầu máy phát cho FCL CŨ (2026-06-23, BE+FE build 0 lỗi, chờ deploy + test)
FCL cũ (`modal-dispatch-order-fcl`) nay cũng có dầu máy phát (2 bản chạy song song khi FCL mới đang test). Tái dùng 100% hạ tầng 17/06 (bảng/SP/endpoint/service/model), KHÔNG tạo/sửa SP nào. BE: thêm nạp generator vào legacy `GetByRefNo` (SP riêng). FE: `computeGenerator()`/`saveGenerator()` + khối UI. Chi tiết done.md. **Anh cần**: deploy API (BE additive) → test trên 1 lệnh FCL cũ (nhập→Lưu→mở lại giữ số; chốt dầu ra source 5).

## ▶ HR — Hợp đồng lao động & Hồ sơ NV (F045, Mức B) — SQL design XONG, chờ chạy SQL + mẫu Word → BE/FE (2026-06-16)
Thay Excel "Danh sách theo dõi HĐLĐ" bằng module trong ERP: theo dõi vòng đời HĐ + **in HĐLĐ ra Word (tải hàng loạt, KHÔNG lưu file)**. Quyết định: **Mức B** = tái dùng tối đa schema HR có sẵn (EmployeeContract/EmployeeSalary/EmployeeAllowance/EmployeeDegree/EmployeeFamily/EmployeeFile), không tạo bảng mới. Lương in từ `EmployeeSalary` IsActived=1 (cơ chế phụ lục khi tăng lương). Chức năng chi tiết: [hr-nhan-su-chuc-nang.md](hr-nhan-su-chuc-nang.md).

**Đã check lại theo yêu cầu chi tiết của anh (2026-06-16) + 3 mẫu Word — đã vá SQL (chưa chạy):**
- Số HĐ tự sinh dạng **STT/VP/<token> Năm** (CT01→"HĐ TV", CT02+CT03→"HĐLĐ", CT04→"HĐ Khoán"), **STT đếm theo VP+Năm+nhóm token** → SP mới `SP_EmployeeContract_GetNextNumber`. Khớp đúng mẫu Word (`045/HN/HĐLĐ 2025`, `001/HN/HĐ TV 2026`).
- **Email tách 2**: Email cũ = email công ty + thêm cột `Employee.PersonalEmail`.
- **Địa điểm làm việc = dropdown**: thêm `Employee.WorkLocationId` + seed `WORK_LOCATION` (HN IDMC / HP 1023 Nguyễn Bỉnh Khiêm); contract.WorkLocation lưu snapshot text in HĐ.
- **Trạng thái NV**: seed `EMPLOYEE_STATUS` (Đang hoạt động/Thử việc/Tạm hoãn/Đã nghỉ) cho `EmployeeStatusId`.
- **Cảnh báo trước 10 ngày**: GetPaging + GetByEmployee thêm tier ≤10 ngày + cờ `IsExpiringSoon`.
- **Chuỗi tính ngày** (TV→XĐ1→XĐ2→KXĐ: start = end trước +1; end = start + N tháng −1 ngày) = prefill ở FE bước B5/B6 (không nằm SQL).
- Bộ phận/Chức danh đã sẵn dropdown (`DEPT`/`TITLES`). Bằng cấp + Người phụ thuộc: SP để bước B6.

**Anh cần (trước khi em code BE/FE):**
1. ✅ ĐÃ CHẠY (2026-06-21) `Migration_HR_LaborContract_DDL_20260616.sql` (ALTER Employee +12 cột gồm **PersonalEmail/WorkLocationId**, ALTER EmployeeContract +9 cột gồm **EmployeeId** + index, seed CONTRACT_TYPE + EMPLOYEE_STATUS + WORK_LOCATION).
2. ✅ ĐÃ CHẠY (2026-06-21) `Migration_HR_LaborContract_SPs_20260616.sql` (14 SP: EmployeeSalary ×5; EmployeeContract ×9 gồm **GetNextNumber** + Create/Update/SetActive/Delete(soft)/GetById/GetByEmployee/**GetPaging**/**GetForPrint**).
3. ✅ Có **3 mẫu Word** ở `NewAPI/`: `Hợp đồng thử việc_xxx.docx`, `HĐLĐ xác định thời hạn.docx`, `HĐLĐ không xác định thời hạn.docx` → em wire placeholder ở bước B3 (chọn lib Word sẽ hỏi anh).

**✅ ĐÃ LÀM (2026-06-16) — Hồ sơ NV (Tab 1) BE+FE build 0 lỗi, chờ deploy + test:**
- SQL #3 `Migration_HR_Employee_HR_SPs_20260616.sql` (anh ĐÃ CHẠY): `SP_Employee_GetByIdHR/CreateHR/UpdateHR` MỚI (không đụng SP cũ); mã NV tự sinh `NV00xxx` y chang SP cũ.
- BE: `Employee.cs` +12 field; `EmployeeViewModel` +EmployeeStatusName/WorkLocationName; `IEmployee`+repo (CreateHRAsync/UpdateHRAsync/GetByIdHR, output param); `EmployeeController` 3 endpoint `/addHR /updateHR /getByIdHR` (gate FunctionCode.EMPLOYEE).
- FE: `Employee` model +field mới; `EmployeeService` +addHR/updateHR/getDetailHR; **component MỚI `modal-employee-hr`** (modal-xl 4 tab; **Tab 1 đầy đủ 6 nhóm A-F**, Tab 2/3/4 placeholder); wire nút **"Hồ sơ HR"** trong list NV (danhmuc/employee) để test.
- **Anh cần**: deploy API mới + `ng build` → vào Danh mục Nhân viên → chọn 1 NV → **Hồ sơ HR** (hoặc test tạo mới qua nút này nếu muốn) → kiểm tra Tab 1 lưu/đọc đủ field mới (email cá nhân, địa điểm LV, trạng thái, liên hệ khẩn cấp, BHXH/BHYT). *(Nút "Hồ sơ HR" hiện mở chế độ sửa NV đang chọn; muốn tạo mới HR thì bấm khi không chọn dòng — em có thể tách nút Thêm HR riêng nếu anh cần.)*

**✅ ĐÃ LÀM (2026-06-16, cụm 2) — F045 + F046 đầy đủ, BE+FE build 0 lỗi:**
- **SQL grant** `Migration_HR_F045_F046_Grant_20260616.sql` (✅ ĐÃ CHẠY 2026-06-21): Functions F045 (`/main/hrm/employee-hr`) + F046 (`/main/hrm/labor-contract`) nhóm HRM, **CHỈ VIEW** + Permissions Admin VIEW. (Thao tác CUD vẫn gate EMPLOYEE.)
- **BE EmployeeContract + EmployeeSalary** (build 0 lỗi): Model + ViewModel (DaysToExpire/IsExpiringSoon/TrackingStatus + ContractNumberSuggestion) + Interface + Repository (map 9 SP Contract gồm GetNextNumber, 5 SP Salary; output param; parse ngày dd/MM/yyyy) + Controller (`/api/employeecontract/*`, `/api/employeesalary/*`, gate EMPLOYEE). Scrutor auto-DI.
- **FE**: model `employee-contract.model` + service `employee-contract.service` / `employee-salary.service`.
- **modal-employee-hr Tab 2 (Hợp đồng) + Tab 3 (Lương)** giờ FUNCTIONAL: bảng lịch sử + thêm/sửa/đặt hiện hành/xóa; **Thêm HĐ → chọn loại → tự sinh số `001/HN/HĐ TV 2026` + prefill ngày theo chuỗi** (TV today/+2th−1d; XĐ end trước+1/+12th−1d; KXĐ end+1 không hạn); tô đỏ HĐ ≤10 ngày. Tab 3 mốc lương (thêm mốc tự tắt mốc cũ).
- **Màn F045 `employee-hr`** (list NV + Thêm/Sửa/Xem mở modal-employee-hr) + **Màn F046 `labor-contract`** (Theo dõi HĐLĐ: lọc chi nhánh/loại HĐ/năm/sắp hết hạn/chỉ hiện hành + keyword; cột còn N ngày màu + trạng thái theo dõi + lương; nút "Quản lý" mở modal NV tại Tab Hợp đồng). Route đăng ký trong hrm-routing (F045/F046).
- **Anh cần**: (1) chạy grant SQL F045/F046; (2) deploy API + `ng build`; (3) **relogin** → menu Nhân sự có "Hồ sơ nhân viên" + "Theo dõi HĐLĐ"; (4) test: thêm/sửa HĐ (kiểm tra tự sinh số + prefill ngày chuỗi TV→XĐ→KXĐ), mốc lương, bảng theo dõi cảnh báo ≤10 ngày.
- **Còn lại**: Tab 4 Hồ sơ phụ (bằng cấp/người phụ thuộc) + **In Word HĐLĐ** (B3, cần chọn lib + dùng 3 mẫu .docx).

**✅ ĐÃ LÀM (2026-06-16, cụm 3) — polish UI modal Hồ sơ NV (FE đã push main):**
- Modal Hồ sơ NV chuyển **full màn hình** (`.modal-hr-full` 98vw, body cao theo viewport, cuộn dọc) vì nhiều dữ liệu.
- **Chuẩn hóa Tab 1 về lưới 3 cột `col-sm-4`** (bỏ lệch bậc thang do trộn 3/4 cột) — `beb4475`.
- **Lề ngang 20px cho thân/header/footer modal** (`.modal-body.hr-body padding:12px 20px`; input không còn dính mép trái/phải do `.row` margin âm) — `7c7b6e3`.
- Commit FE đẩy main đủ để **app mobile** cập nhật.

**Kế hoạch thực hiện (theo thứ tự):**
- ✅ **B1 — BE Model/VM Employee** (XONG): `Employee.cs` +12 prop; `EmployeeViewModel` +field hiển thị. (EmployeeContract.cs / EmployeeSalary.cs VM cho Tab 2/3 — làm ở bước sau.)
- **B2 — BE Repo/Interface**: `IEmployeeContract`/`EmployeeContractRepository` (CRUD + GetPaging + GetByEmployee + GetForPrint), `IEmployeeSalary`/`EmployeeSalaryRepository` (CRUD + GetByEmployee). Map 13 SP qua DapperAdapter. (Scrutor auto-scan.)
- **B3 — BE Controller**: `EmployeeContractController` + `EmployeeSalaryController` (POST hết, FromBodyBase<T> + CheckTokenKey + ClaimRequirement). Riêng endpoint **In Word**: nhận `@Ids` → gọi GetForPrint → merge docx (lib: DocX/OpenXML hoặc Syncfusion) → nhiều người đóng .zip → trả file stream (KHÔNG lưu Path).
- **B4 — FE service/model**: `employee-contract.service.ts`, `employee-salary.service.ts`, models tương ứng (theo BaseService/CacheService convention).
- **B5 — FE màn Theo dõi HĐLĐ**: list mới (giống Excel) — cột tên/CCCD/loại HĐ/từ-đến ngày/lương BHXH/còn N ngày/trạng thái màu; filter keyword/chi nhánh/loại HĐ/năm/sắp hết hạn; chọn nhiều dòng → nút **In HĐLĐ** (tải .zip).
- **B6 — FE hồ sơ NV**: dựng **component MỚI `modal-employee-hr`** (modal-xl, 4 tab — KHÔNG đụng modal-employee cũ). Tab1 Thông tin chung (đủ field cũ+mới), Tab2 Hợp đồng (lịch sử + thêm/sửa/đặt hiện hành/in + auto số HĐ qua GetNextNumber + prefill ngày theo chuỗi), Tab3 Lương/BHXH (lịch sử + thêm mốc), Tab4 Hồ sơ phụ (phụ cấp/bằng cấp/người phụ thuộc/file). **Thiết kế đã chốt 2026-06-16** — chi tiết mockup + field từng tab ở [hr-nhan-su-chuc-nang.md](hr-nhan-su-chuc-nang.md) §4b. Chờ anh duyệt mới code.
- **B7**: rà permission (FunctionCode HR riêng nếu cần) + test E2E.

**Lưu ý:** chưa chọn lib Word — đề xuất hỏi anh khi tới B3 (DocX free vs OpenXML thuần vs Syncfusion). KHÔNG đụng SP/bảng cũ; bảng EmployeeContract trống nên ALTER an toàn.

## ▶ Bảng công văn phòng (F044) — chờ grant SQL + deploy + test E2E (2026-06-14, SQL chính đã chạy, BE+FE build 0 err, ✅ ĐÃ COMMIT — layout box chuẩn HRM + box chạm đáy)
Module tổng hợp công tháng + tiền phạt NV văn phòng (xem done.md). **Anh cần:**
1. ✅ Chạy `Migration_OfficeAttendance_20260614.sql` (XONG).
2. ✅ ĐÃ CHẠY (2026-06-21) `Migration_OfficeAttendance_Grant_20260614.sql` (Functions F044 + quyền Admin → hiện menu).
3. ⬜ Deploy API mới + `ng build` FE.
4. ⬜ Test E2E: relogin → Nhân sự → **Bảng công văn phòng** → **Cấu hình** (nhập ngày lễ + số dư phép/online đầu kỳ nếu cần) → **Import chấm công** (chọn file HN_T4/VT_T4, chọn dòng bắt đầu, import, map tên chưa khớp) → **Tính** → đối chiếu bảng với file tay chị Huệ → **Xuất Excel**.

**Còn để dành (đã chốt hoãn):** quy tắc giải trình ≤5 lần/lần 6+ =30k (cột PenaltyExplain/ExplainCount đã có, chưa tính); phụ cấp giờ đặc biệt IT phía Nam +60'; đẩy tiền phạt sang module lương VP. Điểm cần soi khi test: bậc phạt về sớm T7 (so mốc 10:00), nửa ngày phép+công, match tên trùng.

### ✳ Nữ nuôi con nhỏ +60p — SQL ĐÃ CHẠY + BE/FE XONG (2026-07-03), chờ tắt API build + ng build + test
Hướng: **thuộc tính hồ sơ NV** (không dùng loại lịch F047 đang hoãn). Chi tiết: done.md section đầu. Chốt pháp lý: chỉ nữ nuôi con <12 tháng +60p; mang thai KHÔNG hưởng.
1. ✅ ĐÃ CHẠY `NewAPI/migrations/Migration_OfficeAttendance_NursingChild_20260703.sql` (ALTER Employee +2 cột + DROP+CREATE engine +quỹ 60p + 3 SP HR mang 2 field).
2. ✅ BE (Employee.cs/repo AddHRParams) + FE (employee.model + modal-employee-hr section G) — tsc sạch, C# compile sạch (chỉ khóa API.dll do IIS chạy).
3. ⬜ **Tắt API** → `dotnet build`/publish → chạy lại (khóa DLL); `ng build` + deploy FE.
4. ⬜ **Test E2E**: Danh mục NV → Hồ sơ HR 1 NV → Tab Thông tin chung mục **G. Chế độ chấm công** → tick "Đang nuôi con nhỏ" + ngày sinh con → Lưu → mở lại giữ đúng; **Tính** tháng có ngày con<12th → NV miễn tối đa 60'/ngày (muộn trước, dư tới sớm); bỏ tick → xóa ngày → tính lại không còn +60p.
- ⚠ Khi nào mở lại F047 (ca kíp): engine F047 phải GIỮ nhánh đọc Employee nuôi con nhỏ (đừng ghi đè mất); F047 dùng CREATE OR ALTER — SQL 2014 KHÔNG có, phải đổi sang IF EXISTS DROP+CREATE. Loại `NUOICON` trong seed F047 giờ thừa (nguồn đã chuyển sang Employee) — bỏ khi mở lại.

### ⏸ F044 PHẦN 1 — Lịch đặc biệt + Phân ca điều vận (ĐÃ THIẾT KẾ SQL, HOÃN — làm sau)
File SQL đề xuất (CHỜ DUYỆT, chưa chạy): `NewAPI/migrations/Migration_OfficeAttendance_Schedule_20260623.sql`. Quyết định đã chốt với anh Cường:
- **Cá nhân → phân theo LOẠI** (không hardcode): `Tbl_OfficeWorkScheduleType` (seed HC default / BAC mode ½ngày mốc 10:30 / XUONG 7:30-17:30 / LY 8:00-16:30 / **NUOICON** flex 60p chung muộn-sớm = "Nữ nuôi con < 12 tháng +60p") + `Tbl_OfficeEmployeeSchedule` gán NV↔loại có EffectiveFrom/To (đặt EffectiveTo = ngày con tròn 12 tháng). ⚠ Chốt 2026-07-03: chỉ **nữ nuôi con < 12 tháng** được +60p (luật rõ); **phụ nữ mang thai KHÔNG** mặc nhiên hưởng → đã bỏ chữ "thai sản" khỏi seed (Code cũ THAISAN → **NUOICON**).
- **Điều vận → phân ca theo CHI NHÁNH**: `Tbl_OfficeShiftType` (BranchId NULL=chung; seed CA1 6-14 / CA2 14-22 / CA3 22-6 overnight / **OFF IsDayOff=1 = nghỉ luân phiên KHÔNG trừ phép**) + `Tbl_OfficeShiftAssignment` (NV/ngày, OpMan phân tuần, `ChangeReason` bắt buộc khi đổi ca, `IsLocked` chốt cuối tháng). Function mới **F047** "Phân ca điều vận" (menu Nhân sự) — grant để file riêng mirror F046, CHƯA soạn.
- **Engine** `SP_OfficeAttendance_Calculate` đã viết bản CREATE OR ALTER: phân giải ca→loại→mặc định; ngày có ca = làm full (kể cả T7/CN/**Lễ vẫn chấm muộn/sớm theo ca**); NV mặc định kết quả y hệt engine cũ.
- ⚠️ **Cần đối chiếu khi test**: ca đêm lấy giờ ra từ bản ghi NGÀY HÔM SAU, đang `COALESCE(nx.TimeOut, nx.TimeIn)` — chỉnh nếu máy chấm ghi khác.
- **Khi quay lại:** anh duyệt SQL → soạn grant F047 → BE + FE (màn quản lý loại lịch + gán NV; lưới phân ca tuần OpMan). Chi tiết memory `project_office_attendance_module`.

## ▶ PendingInvoice (F043) modal đọc HĐ — bỏ Cấp 2 + sort Cấp 1 + gán Lô hàng/Công việc (2026-06-19, FE build 0 err, BE compile OK; chờ chạy 1 SQL + deploy + test)
Modal đọc hóa đơn AI: (1) **ẩn dropdown Cấp 2** (chỉ giữ Cấp 1, gửi SubFee=null); (2) **sort Cấp 1**: tên chứa "bán hàng"→đầu, "trả hộ"→2, còn lại giữ nguyên; (3) **Gán cả lô cho Lô hàng / Công việc**: radio "Gán cho" + picker mới `modal-pick-job` (mode job=ShipmentService.getPagingNormal lọc !isFinish; mode workflow=Workflow/getpaging2 lọc !jobLocked; nhóm theo KH + search KH + date range). Lưu `JobId/ShipmentId/WorkflowId` vào `Tbl_PendingInvoice` (KHÔNG đụng Payment). **Anh cần:**
1. ✅ ĐÃ CHẠY (2026-06-21) `Migration_PendingInvoice_JobShipment_20260619.sql` (ALTER +JobId/ShipmentId/WorkflowId; DROP+CREATE SP_PendingInvoice_Create thêm 3 param).
2. ⬜ **Deploy API + `ng build` FE** (Stop IIS Express trước khi build BE vì lock Common.dll — build verify đã dính đúng lock này, compile sạch).
3. ⬜ **Test E2E:** modal chỉ còn 1 dropdown Cấp 1 (thứ tự bán hàng→trả hộ→còn lại); chọn "Lô hàng"→🔍 list job nhóm theo KH, search KH+thời gian, KHÔNG hiện job khóa; "Công việc"→🔍 list workflow → ô Job suy ra read-only; chưa chọn đối tượng = không cho upload; lưu xong DB `Tbl_PendingInvoice` có JobId+ShipmentId(+WorkflowId), SubFeeCode=NULL.
   - ⚠️ **Cần soi khi test**: workflow picker đang scope theo **userid người đăng nhập + isFinish=0** (giống màn "công việc được giao"). Nếu kế toán cần thấy công việc của người khác / đã hoàn thành → báo tôi nới (bỏ userid hoặc bỏ filter isFinish).

## ▶ PendingInvoice/Payment (F043) phân loại phí 2 CẤP — chờ chạy 2 SQL còn lại + deploy + test E2E (2026-06-15, BE+FE build 0 err; xem done.md)
Nâng từ 1 cấp (GroupFeeCode) lên 2 cấp (Lv1→Lv2) + cờ IsInvoiceInput + list group lồng 2 cấp + payment 2 dòng nhóm phí dưới Số tạm ứng + scroll ngang cố định đáy. **Anh cần:**
1. ✅ Đã chạy 3 SQL: `Migration_FeeCodes_2Level_Invoice_20260615.sql` + `Migration_PendingInvoice_SubFee_20260615.sql` + `Migration_Payments_SubFee_20260615.sql`.
2. ✅ ĐÃ CHẠY (2026-06-21) **2 SQL**:
   - `Migration_FeeCodes_CreateUpdate_IsInvoiceInput_20260615.sql` (ALTER SP_FeeCodes_Create/Update +@IsInvoiceInput → cho chỉnh cờ tay trong Danh mục phí).
   - `Migration_PendingInvoice_SeedSubFee_DEV_20260615.sql` (CHỈ DB test — giả lập SubFeeCode cho HĐ nháp cũ để xem list group 2 cấp).
3. ⬜ **Deploy API mới + `ng build` FE** (BE giờ truyền @IsInvoiceInput/@SubFeeCode; cần Stop IIS Express trước khi build vì lock Common.dll).
4. ⬜ **Test E2E:**
   - Danh mục phí mới → phí Cấp 2: cột "HĐ đầu vào" ✓/−; sửa mã → tích/bỏ tích "Có hóa đơn đầu vào" → lưu; thêm Lv2 mới (mặc định tích).
   - Modal đọc hóa đơn: 2 dropdown Cấp 1 → Cấp 2 (Cấp 2 chỉ mã được tích invoice); phải chọn đủ 2 cấp mới upload; lưu → DB có SubFeeCode/Name.
   - List PendingInvoice: group LỒNG 2 cấp (Lv1 → Lv2 → hóa đơn), collapse từng cấp; cả 2 tab.
   - Payment: 2 dòng Nhóm phí cấp 1/Phân nhóm cấp 2 dưới Số tạm ứng, thẳng hàng; picker lọc đúng nhóm+phân nhóm; đổi Cấp 1 → reset Cấp 2 + xóa detail; lưu Payments.SubFeeCode; mở lại phiếu hiện đúng 2 cấp.
   - **Scroll ngang** bảng chi tiết phiếu: thanh cuộn ngang cố định ở đáy màn hình (không nhích theo số dòng). Nếu bị che → chỉnh số `430px` trong `.table_wrapper` của payment-detail.component.css.

## ▶ Bảo mật key (2026-06-15) — đã dời Vietmap key khỏi source
Đã dời `VietmapApiKey` vào `appsettings.Development.json` + `.Production.json` (gitignore), bỏ hardcode trong controller (xem done.md). **Anh cân nhắc:** xin Vietmap cấp key MỚI vì key cũ còn trong git history; đảm bảo `appsettings.Production.json` trên server prod có key (file không theo git). Có thể rà thêm các key khác (Google Maps/Firebase/S3) nếu cần.

## ▶ Draft Site — "Công việc vận chuyển" + tài liệu giao nhận do BOT đính kèm (2026-06-12, Phase A/B/C XONG — còn Phase D ERP + E Bot)

**Mục tiêu**: thêm 1 list bên site nháp hiển thị **công việc vận chuyển** (mirror `shipping-task-opman`). Một **BOT** lấy ảnh **biên bản giao hàng + chứng từ giao nhận hàng hóa**, gắn vào từng chuyến. Tài liệu nằm ở draft; **ERP shipping-task-opman vẫn link tới xem được** (giống view draft lô hàng).

**2 quyết định đã chốt (2026-06-11):**
- **Nguồn list = mirror chuyến ERP read-only** (KHÔNG nhân bản chuyến). Draft chỉ chứa *tài liệu*, link bằng `ShippingTaskId`. Draft site đọc chuyến qua ERP API (cần thêm `ShippingTask/getAllByOpMan` vào `Draft:ReadAllowlist`).
- **Ảnh lưu S3 + bảng draft riêng `draft.DraftTaskDocs`** (không nhúng Payload). **Draft API tự nhận multipart → đẩy S3 → insert** (bot chỉ POST ảnh).

**QĐ MỚI (2026-06-12):**
- **BỎ PROMOTE.** Tài liệu giữ vĩnh viễn ở `draft.DraftTaskDocs`; ERP chỉ ĐỌC NGƯỢC đường dẫn để hiển thị, KHÔNG bê vào `Attachfiles` thật → Phase F bị loại; cột `Status='Promoted'/PromotedAttachId` để không (vô hại).
- **S3 PUBLIC, KHÔNG presign.** Bucket `files-manager-delta-erp` có policy public-read; upload NoACL (giống hệt ERP). `viewUrl = https://{bucket}.s3.{region}.amazonaws.com/{key}` (vĩnh viễn). → ERP đọc ngược chỉ cần ghép URL, KHÔNG cần S3 cred/SDK.
- **File đa loại**: ảnh / PDF / Word / Excel (không chỉ ảnh). BE không chặn loại (chỉ 50MB); FE render thumbnail ảnh + icon Word/Excel/PDF.

**Thứ tự:**
- ✅ **Phase A — SQL XONG (2026-06-12)**: anh chạy [Migration_DraftSite_TaskDocs_20260611.sql]. Bảng `draft.DraftTaskDocs` + 5 SP draft + `dbo.SP_DraftTaskDocs_GetForErp_GetByDateRange` đã tồn tại.
- ✅ **Phase A.2 — KHÔNG cần sửa allowlist**: `GetAllByOpMan` đã có `[ClaimRequirement(WORKFLOW, VIEW)]` → DraftAudienceGuard cho VIEW qua + ClaimRequirementFilter pass nếu token nháp có `WORKFLOW_VIEW` (FilterDraftPermissions giữ `_VIEW`). → user nháp cần WORKFLOW_VIEW ở ERP.
- ✅ **Phase C — draft-web XONG (2026-06-12, build pass)**: `src/app/shipping-task/` list mirror opman read-only (ERP `/api/shippingtask/getallbyopman`) + date range/keyword + cột "Tài liệu (n)" badge + **modal `shipping-task-docs-modal`** (upload nhiều file ảnh/PDF/Word/Excel theo loại, thumbnail ảnh + icon theo loại, xem qua public URL, xóa của mình) + `docCount` thật (1 call `draftTaskDocs/getPaging` gộp client-side). `LookupService.shippingTasksOpMan()` + `DraftTaskDocsService` + interface `ShippingTaskOpManLookup`/`DraftTaskDoc` + route `/shipping-task` + nav nhóm cha **"Quản lý vận tải" → "CV vận chuyển"**.
- ✅ **Phase B — Draft API XONG (2026-06-12, build 0 err)**: `DraftTaskDocsController` (create multipart→S3→insert / getByTask / getPaging / delete, all trả `viewUrl` public) + `DraftTaskDocsRepository` (4 SP draft) + `Services/S3StorageService` (upload NoACL + `GetViewUrl` ghép **public URL**, bucket `files-manager-delta-erp` ap-southeast-1, prefix `DraftTaskDocs/<taskId>/`) + DTOs + DI + `appsettings.AwsConfiguration` + pkg `AWSSDK.S3`. **PathFile lưu S3 KEY**; viewUrl = `https://{bucket}.s3.{region}.amazonaws.com/{key}` (public, vĩnh viễn, không presign).
  - ▶ **Anh cần**: (1) `dotnet restore/run` DraftAPI (nạp AWSSDK.S3 + endpoints); (2) đổi password `draft_app` thật trong appsettings (đang `CHANGE_ME`); (3) `ng serve` draft-web → test upload/xem/xóa chứng từ theo chuyến.
- ⬜ **Phase D — ERP opman** (cách đã chốt: KHÔNG viết SP mới): (1) chạy [Migration_DraftSite_TaskDocs_OpManDocCount_20260612.sql] — **ALTER `SP_ShippingTask_GetByOpMan`** (SP màn opman THẬT, lọc 1 ngày `@Day`) thêm 1 cột `DraftDocCount` (correlated subquery sang draft.DraftTaskDocs). ⚠️ KHÔNG nhầm sang `SP_ShippingTask_GetAllByOpMan` (cái đó draft-web dùng). (2) thêm property `int DraftDocCount` vào `ShippingTaskViewModel`. (3) endpoint ERP đọc file theo `ShippingTaskId` (Dapper inline schema draft, **không SP mới**) → FE ghép public URL. (4) nút 📎 + modal read-only trong `shipping-task-opman`. → `dbo.SP_DraftTaskDocs_GetForErp_GetByDateRange` thành thừa, có thể DROP. **File ALTER mới chỉ là ĐỀ XUẤT — chưa chạy.**
- ⬜ **Phase E — Bot**: chốt hợp đồng API (POST multipart `api/draftTaskDocs/create` kèm token aud=draft). Code bot làm sau.

## ▶ Session 2026-06-07 — chờ anh test E2E (SQL đã chạy xong 2026-06-08)
5 SQL trên đã chạy: SP_DriverFuelClosing_Delete (@Id), SP_DraftEntries_GetPaging (LIKE pattern), SP_DispatchOrder_GetForSummary (+FuelDriverName), SP_DriverFuelApproval_CancelExpired, F039 grant.

**Anh cần**:
1. Restart ERP API (load token Draft 24h + SP changes + appsettings allowlist).
2. Restart DraftAPI port 44362 (code `(int?)` cast + LIKE pattern hoạt động khi SP mới đã chạy).
3. **Test E2E F039**: relogin → `/main/transports/vehiclefuelclosing` → chọn xe + kỳ + Tải dữ liệu → nhập TopUp → Lưu nháp → Tải lại verify candidates pick biến mất → Duyệt → check `IsFuelClosing/IsSummarized`. Edge: tạo phiếu thứ 2 cùng xe → chặn "Xe đang có phiếu chưa duyệt".
4. **Test Hủy IGAS hết hạn**: phiếu fuel-summary đã xuất IGAS mà chưa đổ → nút "Hủy IGAS hết hạn" → nhập lý do → status chuyển -2.
5. **Test Người nhận dầu**: modal-fuel-summary cột mới hiển thị đúng tên NV (từ `Employee.EmployeeFullName` JOIN qua `FuelDriverId`).
6. **Test draft AI**: employee login draft → list job thấy nháp có `Payload.targetEmployeeId` = mình.

## ▶ Phase 5a — View Draft ở ERP — **2/5 list XONG (2026-06-08), 3 list + 5 modal chi tiết còn lại**

**Tiến độ**:
- ✅ **Stage 1 SQL** — `Migration_DraftSite_GetForErp_20260602.sql` (LIKE pattern, bỏ JSON_VALUE). Anh đã chạy 2026-06-08, SP `dbo.SP_DraftEntries_GetForErp_GetPaging` đã tồn tại + 2 list Lô hàng/Canon đã thấy dòng vàng nháp.
- ✅ **Stage 2 BE ERP** — endpoint `POST /api/draft/getPagingForErp` build clean, chạy OK.
- ✅ **Stage 3 FE shared** — `shared/services/draft.service.ts` xong (interface `DraftFilterRequest`/`DraftEntryView`, gọi BE, catch 500 → empty).
- ✅ **Stage 4 — 2/5 list**: Lô hàng thường + Lô hàng Canon merged draft, verified runtime OK. Chi tiết: done.md section đầu.
- 🟡 **Stage 4 — 3/5 list còn lại**: Thanh toán, Phân công CV, Debit Note.
- 🟡 **Stage 3 — modal-draft-*-view (5 modal)**: chưa code. Hiện click vào badge nháp KHÔNG mở gì — anh muốn xem chi tiết payload thì chưa có.

### ▶ Stage 4 — 3 list còn lại (clone pattern shipment-normal)
| List | Component | DraftType | ShipmentType param |
|---|---|---|---|
| Thanh toán | payments-list | Payment | — (omit) |
| Phân công CV | workflow-list | Workflow | — (omit) |
| Debit Note | debit-notes-list | Debit | — (omit) |

Mỗi list cần:
1. Inject `DraftService` + `forkJoin` ERP + draft.
2. `mapDraftToRow*` parse `d.payload` → row shape của list. Field mapping:
   - **Payment**: `Payload.refNo→refNo`, `Payload.targetEmployeeId→người làm`, `Payload.amount→total`, `Payload.shipmentId→lô hàng`.
   - **Workflow**: `Payload.jobId→jobid`, `Payload.handlingGroupId→nhóm`, `Payload.targetEmployeeId→người thực hiện`.
   - **Debit**: `Payload.customerId→KH`, `Payload.totalAmount→tổng`, `Payload.debitDate→ngày`.
3. HTML: `[class.row-draft]` + badge JobId/RefNo + `<ng-container *ngIf="!item._isDraft">` quanh cột Tác vụ. CSS copy 4 dòng `row-draft`/`badge-draft`.
4. Defensive guard 3 lớp: `code=200/201` + `Array.isArray` + client-side filter loại Canon (chỉ áp cho Shipment).

### ▶ Stage 3 — view chi tiết draft (read-only)
- ✅ **Lô hàng thường — XONG (2026-06-11)**: KHÔNG tạo modal riêng, **reuse y nguyên `modal-shipment`** ở chế độ draft-view. Cách làm (pattern cho các list sau):
  - `modal-shipment.component.ts`: thêm cờ `_isDraftView`/`_draftId` + method `viewDraft(payload, draftId)` (parse payload→entity, `flagXem=true`, format ngày tolerant `_draftDate()` cho YYYYMMDD/MM-DD/ISO) + `approveDraft()` (hiện chỉ toast "sẽ bổ sung sau" + emit `@Output ApproveDraft`). Reset `_isDraftView=false` ở `add()`/`edit()` để KHÔNG ảnh hưởng luồng thật.
  - HTML: `.modal-content [class.draft-view]` + badge "NHÁP #id" header + footer nút **Duyệt** (`*ngIf="_isDraftView"`) + nút đổi label "Hủy". Lưu/Lưu&Thêm tự ẩn vì `flagXem`.
  - CSS: `.draft-view` nền `#FFFDF5` viền `#FFC107`, header `#FFF8E1` (đồng bộ list).
  - List `shipment-normal`: badge nháp thêm `(click)="showDraft(item)"` → `modalAddEdit.viewDraft(item._draftPayload, item._draftId)`.
- ✅ **Lô hàng Canon — XONG (2026-06-11)**: áp y hệt pattern trên vào `modal-job-canon` (thêm `_isDraftView`/`_draftId`/`viewDraft()`/`_draftDate()`/`approveDraft()` + reset ở add/edit; HTML nền vàng + badge + nút Duyệt; CSS `.draft-view`; list `job-canon` badge `(click)="showDraft(item)"`).
- 🟡 **3 list còn lại** (Payment / Workflow / Debit): áp cùng pattern — reuse modal gốc tương ứng thêm `viewDraft()`.
- **✅ Phase 4 Promote — Lô hàng + Canon XONG (2026-06-18)**: nút "Duyệt" → `addFromDraft` (endpoint BE mới tách khỏi Create) → tạo job thật + ghi ngược draft (Status='Promoted', PromotedRefNo=JobId, PromotedShipmentId=Id), idempotent chống tạo trùng. Build 0 lỗi, chờ chạy `Migration_DraftSite_PromoteShipment_20260618.sql` + deploy + test E2E. Chi tiết: done.md section đầu. **Còn lại**: promote cho Payment/Workflow/Debit (clone pattern khi 3 list đó có view draft).

### Phase 4 — Promote (sau khi view xong)
ERP cần màn "Duyệt nháp" để bê record `draft.DraftEntries.Payload` → `Tbl_*` thật. Controller promote phải:
- Parse `targetEmployeeId` từ Payload → gán `Tbl_*.EmployeeId`.
- `jobDate/refDate` lấy từ `createdAt` envelope (override Payload).
- Audit log + đóng draft (set `Status='Promoted'`, `PromotedRefNo`, `PromotedAt`).

### Quyết định UX đã chốt (2026-06-02, giữ nguyên)
- Gộp 2 nguồn vào 1 list (không tab riêng).
- Highlight nền vàng `#FFF8E1`, badge `#FFC107`.
- Dòng nháp KHÔNG có action button nào ngoài "Xem" qua badge JobId.
- Sort theo `createdDate desc` chung.

## ▶ Chốt dầu lái xe (DriverFuelClosing) — 2026-06-04 (SQL+BE+FE XONG, chờ anh grant permission + test E2E)
SQL Part 7 redesign (chốt theo XE, 2 bảng `Tbl_DriverFuelClosing` + Detail + TVP + 7 SP) đã chạy OK. BE 6 file (FunctionCode F039 enum sẵn có line 114, Model/ViewModel/Interface/Repo/Controller) build 0 error. FE 6 file mới (model + service + `modal-vehicle-fuel-closing` + list `vehicle-fuel-closing` + route `/transports/vehiclefuelclosing` data.functionCode='F039') build 0 error. Chi tiết: done.md.

**▶ Anh chạy SQL grant** (đã đề xuất trong chat):
```sql
INSERT INTO dbo.ActionInFunctions (FunctionId, ActionId)
SELECT 'F039', x.a FROM (VALUES ('VIEW'),('CREATE'),('UPDATE'),('ACCEPT'),('DELETE')) x(a)
WHERE NOT EXISTS (SELECT 1 FROM dbo.ActionInFunctions y WHERE y.FunctionId='F039' AND y.ActionId=x.a);

DECLARE @AdminRoleId NVARCHAR(450) = (SELECT TOP 1 Id FROM dbo.Roles WHERE Name='Admin');
INSERT INTO dbo.Permissions (RoleId, FunctionId, ActionId)
SELECT @AdminRoleId, 'F039', x.a FROM (VALUES ('VIEW'),('CREATE'),('UPDATE'),('ACCEPT'),('DELETE')) x(a)
WHERE @AdminRoleId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.Permissions p WHERE p.RoleId=@AdminRoleId AND p.FunctionId='F039' AND p.ActionId=x.a);
```
**▶ Test E2E**: relogin (claim mới có F039_*) → `/main/transports/vehiclefuelclosing` → chọn xe + kỳ + Tải dữ liệu → nhập (4) TopUp → quan sát Net/NetAmount → Lưu nháp → Tải lại (candidates đã pick phải biến mất) → Duyệt → check 4 bảng nguồn (`DriverFuelApproval.IsFuelClosing`, `DispatchOrder/FCL/AdditionalFee.IsSummarized`).
**▶ Edge**: tạo phiếu thứ 2 cùng xe → phải chặn "Xe đang có phiếu chưa duyệt"; Net âm phải vẫn ra NetAmount dương (ABS×giá).

## ▶ Draft API view mở rộng (2026-06-02, code xong, anh deploy)
- **▶ SQL** chưa chạy: `Migration_DraftSite_GetPaging_ExtendByEmployee_20260602.sql` (DROP + CREATE `SP_DraftEntries_GetPaging` thêm `@CurrentEmployeeId`).
- **▶ BE DraftAPI** code xong: GetEmployeeId() + Repository signature + Controller GetPaging/GetById (PayloadHasEmployee helper). Anh build + restart DraftAPI.
- **▶ Bỏ check quyền Create/Update DraftAPI**: comment 2 block `User.CanDraft(...)` — cần build + restart cùng cụm trên.

## ▶ ERP App Pool stop — debug (2026-06-02, code xong, anh theo dõi)
- **▶ Filter draft comment tạm** ở [Program.cs:83](D:/Delta/DeltaSoft/NewAPI/API/Program.cs#L83). Anh build + deploy + theo dõi vài ngày.
- **▶ IIS App Pool config** (anh tự áp khi rảnh): Idle Time-out=0, Load User Profile=True, Start Mode=AlwaysRunning, Rapid-Fail Maximum Failures=100, Preload Enabled=True (Site).
- **Pattern**: stop sau ~20 phút idle + phải vào IIS Manager Start. Diagnosis: Idle shutdown w3wp + ephemeral DataProtection keys → cookie decrypt fail cold start → Rapid-Fail stop pool. Hot path nghi vấn ExportInvoice/GetExport 22.5MB JSON.
- **Cách 3 (tách bạch hoàn toàn)** HOÃN — SQL grants `Grant_DraftApp_ErpAccess_20260602.sql` chưa chạy.

## ⏳ CHỜ TEST + COMMIT (2026-06-02) — modal-dispatchorder + modal-fuel-summary
- **modal-dispatchorder** ([modal-dispatchorder.component.ts:533](d:/Delta/DeltaSoft/web-app-update/src/app/shared/components/transports/modal-dispatchorder/modal-dispatchorder.component.ts#L533)): fix `vihicleTypeChanged` không reset `driverName/driverTel/biển số` khi `isSubcontractors` (trước reset → empty + required → form invalid → Lưu im lặng). Tách logic xe nội bộ vs xe thuê ngoài. Chi tiết: done.md.
- **modal-fuel-summary** thêm nút Xóa từng dòng (X đầu row) + nút "Tải lại danh sách" cạnh dropdown Biển kiểm soát (chỉ khi `flagNew && !flagXem`). Chi tiết: done.md.
- **Google routing** [modal-route-compare.component.ts:304](d:/Delta/DeltaSoft/web-app-update/src/app/shared/components/danhmuc/modal-route-compare/modal-route-compare.component.ts#L304): `avoidHighways: true` + `provideRouteAlternatives: true` + sort routes theo distance. BE GoogleMap controller cũng update (chưa có FE caller). Anh confirm Google đã ưu tiên QL.

## ⏳ CHỜ TEST + COMMIT (working tree 2026-06-01) — Canon Job + header NV + dispatchorder polish

### draft-web (working tree main, repo `funneo/DeltaSoftDraftFE`)
- **Canon Job nháp + menu Hàng Canon (2026-06-01)**: port modal-job-canon ERP, modal 85vw, reuse `DraftType='Shipment'` + flag `shipmentType=1176`. ERP allowlist `/api/canonroad/getall` mới — **cần restart ERP API**. Chi tiết: done.md section đầu.
- **Bỏ "Ngày tạo/Ngày lập" UI (2026-06-01)**: 4 form bỏ input, ngày tạo lấy từ `draft.DraftEntries.CreatedAt` SQL. Debit giữ Ngày doanh thu + Ngày vận hành.
- **Bỏ "Kích hoạt" + clean `_isChuyeduyet` (2026-06-01)**: checkbox HTML xóa khỏi Shipment/Canon Job. Payment/Debit clean field dead, `entity.status=false` hardcode.
- **Header "Nhân viên" cho 4 form (2026-05-31)**: banner alert-light TOP form, bắt buộc chọn TRƯỚC khi save. Payment: chọn target → "Người làm TT" auto fill (đổi tay được), modal-list-advance lọc tạm ứng theo NV target.

**Anh test sau khi restart ERP API:**
1. Sidebar có submenu **Hàng Canon → Job**. Click → "Tạo nháp" modal 85vw.
2. Chọn NV header → KH → load Cung đường → fill Xe + LOT + Ngày + Pallets → Lưu.
3. Menu "Lô hàng" thường: KHÔNG thấy record Canon.
4. 4 form không còn input "Ngày tạo/Ngày lập" + không còn "Kích hoạt"/"Chuyển duyệt".
5. Payment NV X → Người làm TT auto = X → modal list-advance thấy tạm ứng của X.

### web-app-update (working tree main)
- **modal-dispatchorder (2026-05-31)**: field "Lái xe ghi nhận dầu" hiển thị lại nhưng KHÔNG required, auto-sync với Lái xe 1 ở `driver1Change()`/`changeVihicle()`. User vẫn override được. Chi tiết: done.md.
- **Cụm cũ 2026-05-28** (chưa commit): modal-execute-fcl + fix "UI đơ F5" + polish dispatchorder. Test xong báo em commit.

**Gợi ý tách commit khi anh OK:**
- draft-web: `feat: Canon Job nhap (menu Hang Canon) + bo ngay tao/kich hoat/chuyen duyet`
- draft-web: `feat: them header Nhan vien (lap ho NV X) o 4 form draft + fix advances employeeId` (gộp 2 cụm)
- web-app-update: `fix: dispatchorder hien Lai xe ghi nhan dau (khong required, auto-sync)`
- web-app-update: 3 commit cũ 2026-05-28 (modal-execute-fcl / fix-backdrop / polish-dispatchorder)

## ✅ ĐÃ COMMIT (2026-05-27) — cụm gmap / FCL mới / hóa đơn / báo giá thầu phụ
Các cụm 2026-05-24/25 đã commit (git log: `3f3682e` gmap, `00333d6` FCL mới, `5fc580e`+hóa đơn flash-lite, `fac87e5` lock báo giá). **API key Gemini đã dời khỏi git** → `appsettings.Development.json` (đã `git rm --cached`). Còn theo dõi chi phí Cloud Billing vài ngày (xem section hóa đơn dưới).
1. **Validate gmap CustomerLocations + Ports**: link sai → 400 "Địa chỉ Google Map không đúng" (không lưu); đổi link → geocode lại; FE hiện message. Bỏ nút test ở modal customer-locations.
2. **Lệnh FCL mới**: (a) modal phát sinh bắt buộc **tải trọng** → tính dầu; (b) khóa lái xe + cung đường vận tải + header sau khi có **refNo**; (c) shipping task sửa tới trước B1; (d) tải trọng inline ở list tự lưu + toast; (e) nút "Lập lệnh (Location)" gate `DISPATCHORDER_CREATE`. *Lưu ý:* modal phát sinh chỉ THÊM mới (sửa inline ở list); nếu muốn "list readonly, sửa trong modal" thì làm chế độ edit cho `modal-add-extra-segment`.
3. **Khóa sửa báo giá thầu phụ đã duyệt** (chỉ bảng transports, KHÔNG Canon): `QuotationSubcontractorsController.Update` đọc trạng thái THẬT từ DB (`GetById`), nếu `IsApproved` → 400 "Báo giá đã duyệt, không được sửa." FE: nút Lưu ẩn khi đã duyệt (kể cả admin/accept).

## Site nháp song song ERP (Draft Site) — Phase 3 XONG 4/4 menu (cập nhật 2026-05-29)
Lộ trình chi tiết + kiến trúc đã chốt: [draft-site-roadmap.md](draft-site-roadmap.md). Tóm tắt: site nháp public cho AI/người nhập lô/cv/TT/debit nháp (JSON envelope, Draft API process riêng + login `draft_app` chỉ schema `draft` chung DB), người duyệt + promote trong ERP thật; ERP API thêm lớp chặn `aud=draft` (read-only allowlist). **Thứ tự (đảo 2026-05-24):** xây TRỌN site nháp trước (P0 DB → P1 ERP API token/đọc-only BE → P2 Draft API → P3 site nháp FE đủ 4 menu), CHƯA đụng FE ERP; view+approve ERP làm sau (P5).
- **✅ Phase 0 XONG (2026-05-24):** schema `draft` + `draft.DraftEntries` + 6 SP `SP_DraftEntries_*` + login `draft_app`.
- **✅ Phase 1 XONG + merge master (2026-05-24):** ERP API token `aud=draft` + `DraftAudienceGuardFilter` default-deny + login-draft.
- **✅ Phase 2 TEST ĐẠT e2e (2026-05-27):** project `D:\Delta\DeltaSoft\DraftAPI` (.NET 9). Xóa nháp KHÔNG cần quyền ERP nhưng chỉ chủ tạo. `createdByName` fallback GetUserName khi GetFullName rỗng.
- **✅ Phase 3 XONG 4/4 menu (2026-05-29) — commit `45f69e6` push `funneo/DeltaSoftDraftFE`:**
  - Lô hàng (2026-05-27): port 4 tab form ERP, list ag-grid với cột khớp ERP.
  - **Debit + Payment + Workflow (2026-05-29):** copy 1:1 từ ERP, modal **fullscreen**, css compact, nút Lưu/Hủy header (bỏ In), bỏ "Chuyển duyệt", reuse `modal-shipment-search` chéo 3 module. Payment có thêm nút chọn Lô hàng (khác ERP). Token JWT mang `employeeId` claim → "Người làm TT" default = chính user. Chi tiết: done.md.
- **✅ Phase 3 ENHANCE (2026-05-30):** fix advances `employeeId` + production env config (commit `54d20b0` + `038cf3a`).
- **▶ Phase 3 ENHANCE WORKING TREE (2026-05-31 → 2026-06-01):** header "Nhân viên" + Canon Job + cleanup (ngày tạo/Kích hoạt/Chuyển duyệt). Chi tiết: done.md 2 section đầu. Anh test rồi báo commit.
- **▶ Public production**: anh đang setup HTTPS site IIS riêng cho draft-web + Draft API. Sau xong → đổi URL trong `environment.prod.ts` từ HTTP sang HTTPS.
- **Việc kế (chờ feedback):**
  - (a) **Canon Debit nháp** + menu Debit Canon (port modal-debit-note-canon ERP, slot trong submenu Hàng Canon đã sẵn).
  - (b) port sub-modal `showJob/showFiles/showDispatchOrder/showQuotationDetail` trong debit-form (đang toast placeholder).
  - (c) **Phase 4 — Promote**: ERP cần màn "Duyệt nháp" để bê record `draft.DraftEntries.Payload` → `Tbl_*` thật. Controller promote phải parse `targetEmployeeId` từ Payload và gán vào `Tbl_*.EmployeeId`, **`jobDate/refDate` lấy từ `createdAt` envelope** (override Payload).
  - (d) **Phase 5** — view/approve ERP (UI duyệt + audit log).

---

## ▶ Đọc hóa đơn AI / PendingInvoice (F043) — SQL+BE+FE XONG (2026-06-09, chờ test E2E + theo dõi chi phí)
Module hoàn chỉnh. Chi tiết: done.md section đầu. **3 SQL đã chạy + Functions.F043 anh tạo tay**:
- `Migration_PendingInvoice_20260609.sql` (bảng + TVP + 7 SP).
- `Migration_PendingInvoice_AddDuplicateRef_20260609.sql` (+2 cột `IsDuplicate/DuplicatesJson` + DROP+CREATE Create/Update).
- `Migration_F043_PendingInvoice_Grant_20260609.sql` (ActionInFunctions × 5 + Permissions Admin).

### ▶ Anh cần test E2E
1. **Restart ERP API** (Stop Shift+F5 → F5 trong VS) — load BE mới + DLL được copy. Relogin → claim JWT có `F043_*`.
2. `/main/advance-payment/pending-invoice` → bấm "Đọc hóa đơn AI".
3. Upload ZIP 5-10 file (có 1-2 file trùng Payment đã có) → modal hiện list: row trùng vàng + badge "TRÙNG" + tooltip RefNo.
4. Test **checkbox**: uncheck dòng test → bấm "Lưu hóa đơn chờ TT (N)" → toast "Đã lưu N hóa đơn" → list reload → row trùng vẫn vàng + badge.
5. Test **Đọc lại đã chọn** (modal): check 1 dòng OK + bấm → BE đọc lại không upload lại. Restart ERP API → retry → phải hiện "Phiên upload hết hạn".
6. Test **Đọc lại 1 dòng** (list): bấm nút Đọc lại 1 row → BE đọc từ `PathFileLocal` → reload → snapshot dup mới.
7. Test **Discard**: đóng modal không lưu → folder `UploadFiles/InvoiceTemp/<uploadId>/` xóa ngay.
8. Test **Cron cleanup**: tạo folder bỏ rơi >24h → sau 6h `InvoiceTempCleanupService` tự dọn (xem log API).

### ▶ Theo dõi chi phí
- Token usage hiển thị trực tiếp ở footer modal: `{in} / {out} = {total}`.
- Cuối tháng anh check Cloud Billing → APIs & Services → Generative Language API → Metrics. Ước tính ~$0.001-0.002/hóa đơn với `gemini-2.5-flash-lite` + LOW + thinking off.
- Nếu ảnh chụp điện thoại dày chữ đọc sai → đổi `mediaResolution=MEDIA_RESOLUTION_LOW` → `MEDIUM` ([GeminiAIRepository.cs:421](D:/Delta/DeltaSoft/NewAPI/API/Repositories/CustomerCommunicate/GoogleServices/GeminiAIRepository.cs#L421)).

### ✅ Tích hợp Payment — XONG (2026-06-10, commit web 9c10562 / API bb88319; chi tiết done.md section đầu)
- ✅ Modal `modal-pending-invoice-picker` (Status=0 + UsedByPaymentId IS NULL, scope user/admin) → fill dòng PaymentDetail kèm `pendingInvoiceId`.
- ✅ Save/Update/Delete Payment → Mark/Release `UsedByPaymentId` (đã nối trong PaymentsRepository).
- ✅ Hóa đơn trùng vẫn cho chọn, UI row vàng + badge "TRÙNG" + tooltip RefNo.
- ✅ **Đính kèm file** (move file `Invoice/`→`UploadFiles/` + AttachFiles `hoa-don<sốHĐ>`), SP mới `SP_PendingInvoice_UpdatePathFileLocal`.
- ▶ **Còn lại**: restart/build API rồi test E2E pick→Lưu phiếu→mở nút file thấy `hoa-don<sốHĐ>` + file đã move sang `~/UploadFiles/`.

### Mặc định có thể chỉnh nếu cần (hardcode trong [GeminiAIRepository.cs](D:/Delta/DeltaSoft/NewAPI/API/Repositories/CustomerCommunicate/GoogleServices/GeminiAIRepository.cs))
- `MaxFilesPerArchive=30`, `MaxTotalUncompressedBytes=100MB`, `MaxParallel=5`.

### Cleanup đã làm
- ✅ Dời API key Gemini → `appsettings.Development.json` (đã gitignore, verified no git leak).
- ✅ Bỏ Vertex AI cũ: `appsettings.json` chỉ còn `Gemini.ModelId`, `API.csproj` xóa `Google.Cloud.AIPlatform.V1`. GIỮ `delta-erp-vn-...json` credential + `GOOGLE_APPLICATION_CREDENTIALS` env var vì DocumentAI vẫn dùng.

---

## Bảo mật / chống bot — 2026-05-21

### Đã làm (cần restart IIS Express + test)
- ✅ **Rate limit login** (.NET 9): 10 lần/60s/IP, trả 429. Lọc tạm ứng theo cá nhân/NCC ở thanh toán. Hợp nhất cảnh báo login chống dò tài khoản. (chi tiết: done.md section đầu)
- ✅ **Vay cá nhân — filter row client-side** (chỉ FE, cần `ng serve` + test): load toàn kỳ → lọc/phân trang/tổng tiền/export đều theo bộ lọc. (chi tiết: done.md section đầu)
- ⚠️ Test NAT văn phòng: nếu nhiều NV chung 1 IP công cộng bị chặn nhầm vào giờ cao điểm → tăng `RateLimit:Login:PermitLimit` trong appsettings.
- ⚠️ Vay cá nhân nay nạp toàn bộ bản ghi trong kỳ (pageSize=99999); nếu dữ liệu 1 kỳ quá lớn cân nhắc lại — hiện volume nhỏ nên OK.

### Lộ trình chống bot còn lại (theo thứ tự ưu tiên đã tư vấn — anh quyết khi nào làm)
- [ ] **Cloudflare trước IIS** (gói Free): bật "Block AI Scrapers", Bot Fight Mode + Managed Challenge cho **host web**; **KHÔNG** áp browser-challenge lên host API (sẽ phá app di động) — API chỉ rate-limit + WAF. Khi bật CF nhớ đảm bảo lấy đúng IP qua `CF-Connecting-IP` (code rate-limit đã hỗ trợ sẵn).
- [ ] **MFA/OTP** (TOTP) — vũ khí mạnh nhất chống cả brute-force lẫn AI agent dùng cred trộm. ERP nên có.
- [ ] **Turnstile** ở form login web (CAPTCHA vô hình). App di động dùng **Play Integrity / App Attest** thay vì Turnstile.
- [ ] **Account lockout** sau N lần sai (Identity đã có lockout cơ chế — cân nhắc bật/cấu hình rõ).
- [ ] **Rút ngắn JWT** (hiện 24h, quá dài) + refresh token + step-up auth cho thao tác nhạy cảm.
- [ ] **Anomaly/velocity detection** + giới hạn export để chống scrape qua UI.
- [ ] IIS: Dynamic IP Restrictions, ẩn header lộ công nghệ, HSTS.

### Quy ước tuyệt đối (memory)
- KHÔNG tự sửa SP / chạy DELETE/UPDATE/ALTER vào CSDL — chỉ đề xuất SQL để anh tự chạy (memory: `feedback_no_auto_db_writes`).

---

## Trạm thu phí gộp + tách modal cung đường phát sinh — hoàn tất 2026-05-20

Đã code xong + build pass (xem done.md section đầu). **Anh cần test E2E + restart IIS Express** (BE DLL bị khóa khi build):

1. **Trạm thu phí trong "Thông tin cung đường"**: chọn cung đường Vietmap có trạm → tự thêm dòng auto (nền vàng) với tên + tiền theo loại xe; nút "Thêm trạm" để thêm dòng nhập tay; đổi loại xe → giá auto cập nhật
2. **Validation lập lệnh**: trạm có tên mà tiền < 1 → cảnh báo + chặn lưu
3. **Khóa sau khi tạo lệnh** (có refNo): ẩn nút Thêm, không sửa/xóa được
4. **Modal cung đường phát sinh tách riêng**: bấm "+ Thêm" → modal `modal-add-extra-segment` mở; bấm Vietmap/So sánh → sub-modal hiện ĐÈ LÊN (modal phát sinh vẫn thấy ở dưới); lưu → totals cập nhật

### Caveat đã flag với anh (xử lý nếu test thấy)
- Sửa lệnh CŨ rồi tính lại Vietmap 1 chặng có thể nhân đôi dòng trạm (dòng load từ DB thiếu `_auto`) — nếu cần, thêm nhận diện dòng auto khi load
- Thiết kế báo cáo riêng cho extras (anh nói "để sau này" — chưa implement)

---

## Cung đường phát sinh — hoàn tất 2026-05-19

Feature đã code xong toàn bộ (SQL chạy production + BE 0 error + FE build pass). Đã chuyển popup inline → modal riêng `modal-add-extra-segment` (2026-05-20, xem section trên). Anh test E2E:

1. **Tạo mới lệnh**: chưa chốt "Chặng cuối" → nút Lưu KHÔNG hiện. Chốt → Lưu hiện. Trường hợp chỉ 1 chặng → auto-default "Chặng cuối"
2. **Sau khi save → reopen**: Vietmap/So sánh/Lưu mặc định ở cung đường vận tải biến mất; section "Cung đường phát sinh" hiện kèm nút "+ Thêm"
3. **Đổi tải trọng inline** trên row extra → debounce 400ms gọi `UpdateExtraSegment` → totals tự cập nhật
4. **Sau B1 (status≥3)**: extras locked, chỉ còn icon "Xem map"

### Việc còn lại (nếu test phát sinh issue)
- Có thể cần thêm endpoint `Get-By-Id` cho extra (hiện chỉ Get-By-FclRefNo qua bundle GetByRefNoWithTOAsync)

---

## Refactor TO ↔ FCL — Phase 2 còn việc nhỏ

### Trạng thái hiện tại
- ✅ Phase 1A, 1C, 2 SQL đã chạy production
- ✅ BE refactor xong (0 errors), FE Modal V2 đầy đủ + E2E pass
- ✅ Cung đường phát sinh đã thêm (xem section trên)

### Việc còn lại

#### FE — Trang list lệnh mới (ĐÃ XONG cơ bản 2026-05-22)
- ✅ Tạo component MỚI `dispatch-order-fcl-new` (list FCL isLegacy=0, UI hiện đại), repoint route `transport-order` → module mới. KHÔNG đụng FCL list cũ & TO (user tự lo phần FCL cũ). Chi tiết: done.md section đầu.
- ⚠️ Cần: (a) user thêm param `@IsLegacy` vào `SP_DispatchOrderFCL_GetAll`; (b) user xử lý FCL list cũ truyền `isLegacy=1`; (c) `ng serve` + test giao diện.
- Việc trước mắt đã ẩn (bật lại sau khi cần): Export, Chốt lệnh (SLL + từng dòng), Thanh toán.
- `TransportOrderModule`/component cũ còn nguyên nhưng không route nào dùng → cân nhắc xóa sau.

#### FE — Cleanup
- Search & remove dead code các form field cũ (Chang/Luonghang/Cang/Nhamay/etc.) trong template modal v2 nếu còn

### Quy ước quan trọng (đã chốt với anh)
- KHÔNG đụng BE/SP/FE hiện có của FCL legacy → tất cả tạo song song (`WithTO`)
- SP naming: `SP_<TableName>_<Action>` — KHÔNG gộp action với tên bảng khác
- "Tạo lệnh xong" = có `refNo` (khóa cung đường vận tải main); "Chốt B1" = `status >= 3` (khóa extras)
- Tongdau/TongKm/Chiphidau công thức gộp main segments + extra segments + OilCompensation
- `IsLegacy=0` set explicit khi INSERT FCL mới

### Tham chiếu
- Schema dump TO: `D:/Delta/DeltaSoft/web-app-update/sp_transportOrder.sql` (UTF-16 LE, đã reflect Phase 1C)
- Schema dump FCL: `D:/Delta/DeltaSoft/web-app-update/dispatchOrderFcl.sql` (UTF-16 LE)
- Migration files: `Migration_TO_FCL_Phase1A`, `Phase1C`, `Phase2_SPs_20260515`, `Migration_TO_ExtraSegments_20260519`
- Memory: `feedback_keep_legacy_create_new`, `feedback_sp_naming_convention`, `feedback_compact_ui_density`

---

## DB Migration Pending (chạy trong SSMS)
- [ ] Chạy `Ports_GroupPort_And_IsAvoided_Migration.sql` (file tại `NewAPI/`):
  - **Part A** (tự động): migrate GroupPorts → OtherCategories, thêm GroupPortId FK, update mapping, drop GroupPort column, recreate 4 Ports SPs
    - ⚠️ Kiểm tra lại logic sinh Code trong `SP_Ports_Create` (placeholder `PORT + padded Id`)
  - Part B (IsAvoided cho Segment_Etcs) — **không cần nữa**, đã thay bằng Segment_Stations
- [ ] Sau khi test Ports ổn: chạy cleanup `DROP TABLE Tbl_GroupPorts` + `DROP PROCEDURE SP_GroupPorts_GetAll` (commented ở cuối file migration)

## Transport Order Modal — Việc còn lại
- [ ] **SP GetById Result 6** (SSMS): chạy ALTER SP để thêm JOIN `Customers`, `Tbl_Shipments` (JobId), `Tbl_Ports` (PortOfLiftingName/PortOfLiftOffName) + các cột trực tiếp từ ShippingTask (`ContType`, `PickupTime`, `SealNumber`, `ReferCode`) — template SQL đã có, cần verify tên bảng/cột
- [ ] **`note` per-segment lưu DB**: `TransportOrderSegment.note` (FE model ✅, `_rebuildDispatchSummarize()` dùng ✅) cần: thêm cột `Note NVARCHAR(500)` vào `Tbl_TransportOrder_Segments`; cập nhật TVP `TypeTransportOrderSegment`; cập nhật SP_Create/Update/GetById để lưu + đọc `Note`; sau khi GetById trả Note thì `_rebuildDispatchSummarize()` phải được gọi khi load edit
- [ ] **Nhà thầu phụ**: toggle đã bỏ khỏi UI, form subcontractor đã xóa — cần thiết kế lại luồng xe thuê ngoài (giải quyết sau)
- [ ] **Verify `vihicletype=0`**: kiểm tra SP `VihicleService.getAll` có trả về tất cả xe khi `@type=0` không, nếu không cần điều chỉnh
- [ ] **Permissions `TO_CLOSING` / `TO_ACCEPT`**: thêm 2 permission code này vào DB `Tbl_Functions` nếu chưa có
- [ ] **`updateState()`**: hiện dùng `update()` chung, cân nhắc thêm endpoint `POST /api/TransportOrder/update-state` riêng (nhẹ hơn, chỉ update status + feedback)
- [ ] **Test Segment_Stations**: test tạo TO có cung đường Vietmap → kiểm tra `Tbl_TransportOrder_Segment_Stations` có lưu đúng `AllPrices` JSON không
- [ ] **Test Route Segment Defaults**: test nút "Lưu mặc định" → kiểm tra `Tbl_RouteSegmentDefaults` + `Tbl_RouteSegmentDefault_Stations` lưu đúng; test mở lại modal tạo TO mới → đoạn A→B tự điền từ bảng mặc định

## Transport Order List — Việc còn lại
- [ ] **Kiểm tra `rStatus`**: SP_TransportOrder_GetAll có trả về `rStatus` không — nếu có thì bỏ tính toán client-side; nếu không thì giữ nguyên
- [ ] **Chức năng cập nhật trạng thái**: xem xét thêm action "Gửi lệnh" / "Từ chối" trực tiếp từ list (tương tự FCL chotlenh)

## Module Tính Lương Lái Xe — PLANNED (chưa bắt đầu)
Thiết kế đầy đủ tại `D:\Delta\DeltaSoft\NewAPI\KeHoach_TOANBO_LuongLaiXe.docx`. Memory: `project_driver_salary_module.md`. User sẽ thông báo khi bắt đầu.

**Câu hỏi cần xác nhận trước Phase 1:**
1. RouteGroupId trên lệnh: đặt thủ công hay tự động theo cung đường?
2. SalaryVehicleClassId: ai gán? UI ở đâu?
3. Milkrun nhận biết qua RouteGroupId=GR09 + RouteCode hay flag riêng?
4. TransportOrder có cột SoLuuCa (lưu ca xe) chưa?
5. Employee.NumberOfChildren có trong DB chưa?
6. Phase 1 scope: container nội địa trước hay toàn bộ?

### Phase 1 — SQL Migration + Cấu hình
- [ ] ALTER `Tbl_VehicleTypes`: thêm `SalaryVehicleClassId INT NULL FK OtherCategories`
- [ ] ALTER `Tbl_Employees`: thêm `DriverSalaryTypeId TINYINT NULL`
- [ ] ALTER `Tbl_TransportOrders`: thêm `RouteGroupId INT NULL FK OtherCategories`
- [ ] ALTER `Tbl_Routes`: thêm `TripSalaryMin INT NULL DEFAULT 0`
- [ ] INSERT OtherCategories: 10 nhóm tuyến (SALARY_ROUTE_GROUP: GR01-GR10) + 5 class xe (SALARY_VEHICLE_CLASS: VC01-VC05)
- [ ] CREATE + INSERT `Tbl_DriverSalaryDayWageConfig` (~30 rows: 9 nhóm × 3 class)
- [ ] CREATE + INSERT `Tbl_DriverSalaryKmsConfig` (5 rows: VC01-VC05 với KmsRate + CbtShortRate)
- [ ] CREATE + INSERT `Tbl_DriverSalaryMilkrunConfig` (42 rows: MC01-MC22, MF23-MF35, MK36, MZ37-MN41, MC42)
- [ ] CREATE `Tbl_DriverSalary` (Id, DriverId, Month, Year, BranchId, Status, TotalAmount, ConfirmedBy)
- [ ] CREATE `Tbl_DriverSalaryDetail` (Id, SalaryId, TransportOrderId, DayWage, KmsSalary, TripMin, PhuCapLenh, Total)
- [ ] BE: DriverSalaryConfig Repository + Controller (CRUD cho 3 bảng config)
- [ ] FE: dropdown `SalaryVehicleClass` trong modal quản lý loại xe
- [ ] FE: dropdown `DriverSalaryType` trong hồ sơ nhân viên
- [ ] FE: dropdown `RouteGroupId` trong modal Transport Order khi tạo/sửa lệnh

### Phase 2 — Engine tính lương
- [ ] SP `SP_DriverSalary_Calculate(@Month, @Year, @BranchId)` — tính lương tất cả lái xe trong tháng, INSERT/UPDATE Tbl_DriverSalary + Tbl_DriverSalaryDetail
- [ ] BE: `DriverSalaryRepository` (Calculate, GetByMonth, GetDetail, Confirm, Lock)
- [ ] BE: `DriverSalaryController` (POST calculate, get-by-month, get-detail, confirm, lock)

### Phase 3 — Giao diện tính lương
- [ ] Màn hình chọn tháng/năm + chi nhánh → bấm "Tính lương" → preview bảng lương tổng hợp
- [ ] Expand row per lái xe → chi tiết từng lệnh (DayWage, KmsSalary, TripMin, PhuCap, Total)
- [ ] Workflow: draft → confirmed → locked (locked không sửa được)
- [ ] Filter/search theo tên lái xe, xe, nhóm tuyến

### Phase 4 — Xuất phiếu + Kế toán
- [ ] Export Excel bảng lương tháng (tổng hợp + chi tiết)
- [ ] PDF phiếu lương cá nhân gửi lái xe
- [ ] Tạo Phiếu Chi tự động từ bảng lương đã lock (1 phiếu = 1 lái xe, số tiền = TotalAmount)

## Other Known Pending
- Claude AI controller — endpoint exists, không có frontend
- `appsettings.json` ClaudeApiKey còn trống

## Notes
- `angular.json` budget `anyComponentStyle` đã tăng lên 50 kB (error) / 30 kB (warning) — tránh build fail khi CSS component lớn như modal-vietmap-routes
- `Migration_TransportOrder_Stations_20260428.sql` đã chạy thành công (2026-04-29) — bao gồm cả Step 0 drop 3 cột + Steps 1-13 Segment_Stations + Route Defaults
