import { Component, OnInit } from '@angular/core';
import { MessageContstants } from '@app/shared/constants';
import { NotificationService, UtilityService } from '@app/shared/services';
import { FuelDgas3MonitorService, FuelDgas3Outbound } from '@app/shared/services/transports/fuel-dgas3-monitor.service';
import * as moment from 'moment';
import { PageChangedEvent } from 'ngx-bootstrap/pagination';
import { Subscription } from 'rxjs';

const MaxRows = 100000; // lấy hết theo khoảng ngày, server không phân trang

// F047 — Theo dõi tích hợp dGas3 (Innvie): danh sách dòng gửi start/complete + gửi lại dòng lỗi.
// Chỉ gửi lại dòng lỗi có lần gửi cuối từ mốc golive (BE khóa theo AppSettings:Dgas3GoliveLocal).
@Component({
  selector: 'app-fuel-dgas3-monitor',
  templateUrl: './fuel-dgas3-monitor.component.html',
  styleUrls: ['./fuel-dgas3-monitor.component.css']
})
export class FuelDgas3MonitorComponent implements OnInit {
  pageIndex = 1;
  pageSize = 50;
  totalRows = 0;
  keyword = '';
  list: FuelDgas3Outbound[] = [];
  listFilter: FuelDgas3Outbound[] = [];   // bảng hiển thị = list sau lọc cột (lọc trong trang đang xem)
  colFilter: { [k: string]: string } = {};
  busy: Subscription;
  loading = false;
  bulkRunning = false;

  sentStatus: number = null;
  sourceType: number = null;
  readonly listStatus = [
    { value: 1, text: 'Thành công' },
    { value: 2, text: 'Lỗi tạm (mạng/5xx)' },
    { value: 3, text: 'Lỗi' },
    { value: 0, text: 'Chờ gửi' },
  ];
  readonly listSourceType = [
    { value: 1, text: 'Lệnh vận chuyển cũ' },
    { value: 4, text: 'Lệnh FCL' },
    { value: 3, text: 'Lệnh FCL cũ (legacy)' },
  ];

  golive: Date = null;
  bulkTake = 200;
  isProd = false;

  public ngayBatDau: Date = moment().subtract(7, 'days').startOf('day').toDate();
  public ngayKetThuc: Date = this._utilityService.ngayKetThuc;
  public dateOptions = this._utilityService.dateOptionMultis(this.ngayBatDau, this.ngayKetThuc);

  constructor(
    private service: FuelDgas3MonitorService,
    private notificationService: NotificationService,
    private _utilityService: UtilityService) { }

  ngOnInit(): void {
    this.service.getInfo().subscribe((res: any) => {
      if (res?.code == '200') {
        this.golive = res.data?.goliveLocal ? new Date(res.data.goliveLocal) : null;
        this.bulkTake = res.data?.bulkTake || 200;
        this.isProd = !!res.data?.isProd;
        this.markCanResend();
      }
    });
    this.loadData();
  }

  selectedDate(event) {
    this.ngayBatDau = new Date(event.start);
    this.ngayKetThuc = new Date(event.end);
    this.timKiem();
  }

  timKiem(): void {
    this.pageIndex = 1;
    this.loadData();
  }

  // Phân trang ở FE: dữ liệu đã lấy hết theo khoảng ngày + từ khóa, chỉ cắt trang để hiển thị.
  pageChanged(event: PageChangedEvent): void {
    this.pageIndex = event.page;
  }

  get pagedList(): FuelDgas3Outbound[] {
    const start = (this.pageIndex - 1) * this.pageSize;
    return this.listFilter.slice(start, start + this.pageSize);
  }

  // Lấy HẾT dòng theo khoảng ngày + từ khóa (server không phân trang); lọc cột + phân trang ở FE.
  loadData(): void {
    this.loading = true;
    this.busy = this.service.getPaging(
      1, MaxRows,
      moment(this.ngayBatDau).format('YYYY-MM-DD'), moment(this.ngayKetThuc).format('YYYY-MM-DD'),
      this.keyword?.trim() ?? '',
      {}
    ).subscribe((res: any) => {
      this.loading = false;
      if (res?.code == '200') {
        this.list = (res.data || []).map((x: FuelDgas3Outbound) => ({
          ...x,
          startLocal: x.completedAtUtc ? new Date(x.completedAtUtc.endsWith('Z') ? x.completedAtUtc : x.completedAtUtc + 'Z') : null
        }));
        this.totalRows = res.listData || 0;
        this.markCanResend();
        this.filter();
      } else {
        this.list = [];
        this.listFilter = [];
        this.totalRows = 0;
        this.notificationService.printErrorMessage(MessageContstants.GETDATA_ERR_MSG + '\n' + (res?.message || res?.code));
      }
    }, _ => this.loading = false);
  }

  // Lọc theo cột trên toàn bộ dữ liệu đã lấy về. Ngày so theo chuỗi hiển thị dd/MM/yyyy HH:mm.
  filter(): void {
    this.pageIndex = 1;
    const has = (v: any, key: string) => {
      const f = this.colFilter[key]?.trim().toLowerCase();
      return !f || (v ?? '').toString().toLowerCase().includes(f);
    };
    const dt = (d: any) => d ? moment(d).format('DD/MM/YYYY HH:mm') : '';
    this.listFilter = this.list.filter(x =>
      (this.sourceType == null || x.sourceType == this.sourceType)
      && (this.sentStatus == null || x.sentStatus == this.sentStatus)
      && has(x.sourceRefNo, 'soLenh')
      && has(`${x.driverCode ?? ''} - ${x.driverName ?? ''}`, 'laiXe')
      && has(x.licensePlate, 'bienSo')
      && has(x.eligibleFuelLiters, 'lit')
      && has(dt(x.startLocal), 'gioStart')
      && has(x.httpStatusCode, 'http')
      && has(x.sentStatus == 1 ? x.outcomeExternal : x.errorMessage, 'loi')
      && has(x.retryCount, 'lanGui')
      && has(dt(x.lastAttemptDate), 'guiCuoi'));
  }

  // Giống điều kiện BE (Dgas3ResendService.CheckCanResend) — BE vẫn kiểm lại.
  private markCanResend(): void {
    this.list.forEach(x => x.canResend = !!this.golive
      && (x.sentStatus == 2 || x.sentStatus == 3)
      && x.sourceType != 2
      && !!x.lastAttemptDate && new Date(x.lastAttemptDate) >= this.golive);
  }

  resend(item: FuelDgas3Outbound): void {
    if (!item.canResend || item.sending) return;
    item.sending = true;
    this.service.resend(item.id).subscribe((res: any) => {
      item.sending = false;
      if (res?.code == '200') {
        this.notificationService.printSuccessMessage(`${item.sourceRefNo}: ${res.message}`);
      } else {
        this.notificationService.printErrorMessage(`${item.sourceRefNo}: ${res?.message || res?.code}`);
      }
      this.loadData();
    }, _ => item.sending = false);
  }

  resendBulkConfirm(): void {
    if (!this.golive) {
      this.notificationService.printErrorMessage('Chưa cấu hình mốc golive dGas3 — không gửi lại được.');
      return;
    }
    const loai = this.listSourceType.find(x => x.value == this.sourceType)?.text ?? 'tất cả loại lệnh';
    this.notificationService.printConfirmationDialog(
      `Gửi lại tối đa ${this.bulkTake} dòng lỗi (${loai}) từ golive ${moment(this.golive).format('HH:mm DD/MM/YYYY')}?`,
      () => this.resendBulk());
  }

  private resendBulk(): void {
    this.bulkRunning = true;
    this.service.resendBulk(this.sourceType).subscribe((res: any) => {
      this.bulkRunning = false;
      if (res?.code == '200') {
        const d = res.data;
        let msg = `Đã gửi lại ${d.total} dòng: ${d.success} thành công, ${d.failed} lỗi.`;
        if (d.errors?.length) msg += '\n' + d.errors.map(e => `- ${e.message} (${e.count})`).join('\n');
        if (d.moreRemaining) msg += `\nCó thể còn dòng lỗi — bấm gửi lại tiếp.`;
        if (d.total == 0) msg = 'Không có dòng lỗi nào sau golive để gửi lại.';
        this.notificationService.printAlert('Kết quả gửi lại dGas3', msg);
      } else {
        this.notificationService.printErrorMessage(res?.message || res?.code);
      }
      this.loadData();
    }, _ => this.bulkRunning = false);
  }

  statusText(s: number): string {
    return s == 1 ? 'Thành công' : s == 2 ? 'Lỗi tạm' : s == 3 ? 'Lỗi' : 'Chờ gửi';
  }

  statusClass(s: number): string {
    return s == 1 ? 'label label-success' : s == 2 ? 'label label-warning' : s == 3 ? 'label label-danger' : 'label label-default';
  }

  sourceText(t: number): string {
    return t == 1 ? 'Lệnh cũ' : t == 2 ? 'Phiếu BS' : t == 3 ? 'FCL cũ' : t == 4 ? 'FCL' : '';
  }
}
