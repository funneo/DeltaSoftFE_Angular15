import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FromBodyBase } from '@app/shared/models';
import { environment } from '@environments/environment';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../auth.service';
import { BaseService } from '../base.service';
import { JwtService } from '../jwt.service';

// 1 dòng Tbl_FuelDgas3Outbound (SP_FuelDgas3Outbound_Search).
export interface FuelDgas3Outbound {
  id?: number;
  sourceType?: number;          // 1 lệnh cũ · 2 phiếu BS chi phí · 3 FCL cũ · 4 FCL
  sourceRefNo?: string;
  transportOrderCode?: string;
  driverName?: string;
  driverCode?: string;
  licensePlate?: string;
  eligibleFuelLiters?: number;
  completedAtUtc?: string;      // = giờ start (UTC)
  sentStatus?: number;          // 0 chờ · 1 thành công · 2 lỗi tạm · 3 lỗi
  httpStatusCode?: number;
  outcomeExternal?: string;
  errorMessage?: string;
  retryCount?: number;
  lastAttemptDate?: string;     // giờ VN
  createdDate?: string;
  // FE
  startLocal?: Date;
  canResend?: boolean;
  sending?: boolean;
}

export interface FuelDgas3MonitorFilter {
  sentStatus?: number;
  sourceType?: number;
}

// Màn F047 "Theo dõi tích hợp dGas3" (09/12/2026).
@Injectable({
  providedIn: 'root'
})
export class FuelDgas3MonitorService extends BaseService {
  private token: string;
  private readonly url = `${environment.apiUrl}/api/FuelDgas3Monitor`;

  constructor(private http: HttpClient, jwtService: JwtService, private authService: AuthService) {
    super();
    this.token = jwtService.getToken();
  }

  private post(action: string, p: FromBodyBase<any>) {
    p.tokenKey = this.token;
    return this.http.post(`${this.url}/${action}`, p)
      .pipe(map((response: any) => {
        if (response.code == '401')
          this.authService.logout();
        else return response;
      }), catchError(this.handleError));
  }

  // fromDate/toDate: 'YYYY-MM-DD' (ngày VN theo giờ start).
  getPaging(pageIndex: number, pageSize: number, fromDate: string, toDate: string, keyword: string, filter: FuelDgas3MonitorFilter) {
    const p: FromBodyBase<FuelDgas3MonitorFilter> = { pageIndex, pageSize, fromDate, toDate, keyWord: keyword, item: filter };
    return this.post('GetPaging', p);
  }

  getInfo() {
    return this.post('GetInfo', {});
  }

  resend(id: number) {
    const p: FromBodyBase<number> = { item: id };
    return this.post('Resend', p);
  }

  // sourceType: null = tất cả.
  resendBulk(sourceType: number | null) {
    const p: FromBodyBase<number> = { item: sourceType };
    return this.post('ResendBulk', p);
  }
}
