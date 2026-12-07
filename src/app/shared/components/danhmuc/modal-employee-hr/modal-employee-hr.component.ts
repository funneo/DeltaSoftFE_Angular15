import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { HttpParams } from '@angular/common/http';
import { MessageContstants } from '@app/shared/constants';
import { FormatContstants } from '@app/shared/constants/format.constants';
import {
  AuthService, BranchService, EmployeeService, NotificationService,
  OtherCategoriesService, UtilityService,
} from '@app/shared/services';
import { EmployeeContractService } from '@app/shared/services/employee-contract.service';
import { EmployeeSalaryService } from '@app/shared/services/employee-salary.service';
import { Branch, Employee, OtherCategories, ResponseValue } from '@app/shared/models';
import { EmployeeContract, EmployeeSalary, ContractNumberSuggestion } from '@app/shared/models/employee-contract.model';
import { Attachfiles } from '@app/shared/models/attachfiles.models';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { environment } from '@environments/environment';
import * as moment from 'moment';
import { ModalAttachfileComponent } from '../../systems/modal-attachfile/modal-attachfile.component';

@Component({
  selector: 'modal-employee-hr',
  templateUrl: './modal-employee-hr.component.html',
  styleUrls: ['./modal-employee-hr.component.css']
})
export class ModalEmployeeHrComponent implements OnInit {

  public entity: Employee;
  public listBranch: Branch[] = [];
  listDepartment: OtherCategories[] = [];
  listTitle: OtherCategories[] = [];
  listStatus: OtherCategories[] = [];
  listWorkLocation: OtherCategories[] = [];

  listSex = [{ id: false, name: 'Nữ' }, { id: true, name: 'Nam' }];
  // Giấy tờ: chỉ CCCD + GPLX (bỏ Hộ chiếu/CMND 07/12/2026) — idType luôn = 1
  // Nơi cấp CCCD theo thời kỳ (gợi ý, vẫn gõ tay được)
  readonly ID_PLACE_DKQL = 'Cục Cảnh sát ĐKQL cư trú và DLQG về dân cư';       // CCCD mã vạch, trước 2021
  readonly ID_PLACE_QLHC = 'Cục Cảnh sát quản lý hành chính về trật tự xã hội'; // CCCD gắn chip 2021 -> 30/06/2024
  readonly ID_PLACE_BCA = 'Bộ Công an';                                          // thẻ Căn cước từ 01/07/2024
  listIdIssuePlace = [this.ID_PLACE_BCA, this.ID_PLACE_QLHC, this.ID_PLACE_DKQL];
  // Hạng GPLX: mới (Luật TTATGTĐB 2024, từ 01/01/2025) + cũ (còn giá trị tới khi đổi)
  listDlClass = [
    ...['A1', 'A', 'B1', 'B', 'C1', 'C', 'D1', 'D2', 'D', 'BE', 'C1E', 'CE', 'D1E', 'D2E', 'DE']
      .map(c => ({ code: c, group: 'Hạng mới (từ 01/01/2025)' })),
    ...['A2', 'A3', 'A4', 'B2', 'E', 'FB2', 'FC', 'FD', 'FE']
      .map(c => ({ code: c, group: 'Hạng cũ' })),
  ];
  private _autoIdExpiry: string = null;   // giá trị hết hạn CCCD tự tính gần nhất (để biết HR đã sửa tay chưa)
  listMarital = [{ id: false, name: 'Độc thân' }, { id: true, name: 'Đã kết hôn' }];

  public flagXem = false;
  public flagSave = false;
  public busy: Subscription;
  pathImage = '';
  viewAttachFiles = false;
  _hr = false;

  dobOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  startOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  issueOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  childOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  idExpOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  dlIssueOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  dlExpOptions = this._utilityService.dateTimeOptionDays(new Date(), false);
  cOpt = this._utilityService.dateTimeOptionDays(new Date(), false);

  // ===== Tab 2 — Hợp đồng =====
  listContractType: OtherCategories[] = [];
  listContracts: EmployeeContract[] = [];
  contractEdit: EmployeeContract = null;
  showContractForm = false;

  // ===== Tab 3 — Lương =====
  listSalary: EmployeeSalary[] = [];
  salaryEdit: EmployeeSalary = null;
  showSalaryForm = false;
  savingChild = false;

  @Output() SaveSuccess: EventEmitter<any> = new EventEmitter();
  @Output() CloseModal: EventEmitter<any> = new EventEmitter();
  @ViewChild('modalAddEdit', { static: false }) modalAddEdit: ModalDirective;
  @ViewChild('myHandle', { static: false }) myHandle: any;
  @ViewChild(ModalAttachfileComponent, { static: false }) modalAttackFiles: ModalAttachfileComponent;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private otherCategoryService: OtherCategoriesService,
    private notificationService: NotificationService,
    private _utilityService: UtilityService,
    private branchService: BranchService,
    private contractService: EmployeeContractService,
    private salaryService: EmployeeSalaryService) {
    this._hr = this.authService.hasPermission('EMPLOYEE_HR');
  }

  ngOnInit(): void {
    this.loadBranch();
    this.loadCategory('DEPT', 'listDepartment');
    this.loadCategory('TITLES', 'listTitle');
    this.loadCategory('EMPLOYEE_STATUS', 'listStatus');
    this.loadCategory('WORK_LOCATION', 'listWorkLocation');
    this.otherCategoryService.getAll(new HttpParams().set('type', 'CONTRACT_TYPE'))
      .subscribe((res: ResponseValue<OtherCategories[]>) => {
        if (res.code == '200' || res.code == '201') this.listContractType = res.data;
      });
  }

  loadBranch() {
    this.branchService.getAll().subscribe((res: ResponseValue<Branch[]>) => {
      if (res.code == '200' || res.code == '201') this.listBranch = res.data;
    });
  }

  loadCategory(type: string, target: 'listDepartment' | 'listTitle' | 'listStatus' | 'listWorkLocation') {
    const params = new HttpParams().set('type', type);
    this.otherCategoryService.getAll(params).subscribe((res: ResponseValue<OtherCategories[]>) => {
      if (res.code == '200' || res.code == '201') this[target] = res.data;
      else if (res.code == '204') this[target] = [];
    });
  }

  add() {
    this.entity = { status: true, nationality: 'Việt Nam', idType: 1 };
    this._autoIdExpiry = null;
    this.pathImage = '';
    this.flagXem = false;
    this.flagSave = false;
    this.listContracts = [];
    this.listSalary = [];
    this.showContractForm = false;
    this.showSalaryForm = false;
    this.modalAddEdit.show();
  }

  edit(id: string, flag: boolean) {
    this.flagXem = flag;
    this.flagSave = false;
    this.busy = this.employeeService.getDetailHR(id).subscribe((res: ResponseValue<Employee>) => {
      if (res.code == '200' || res.code == '201') {
        this.entity = res.data;
        this.pathImage = this.entity.imagePath
          ? environment.apiUrl + this.entity.imagePath.toString().replace('~', '') : '';
        this.entity.dateOfBirth = this._toVn(this.entity.dateOfBirth);
        this.entity.startDate = this._toVn(this.entity.startDate);
        this.entity.issueedDate = this._toVn(this.entity.issueedDate);
        this.entity.childBirthDate = this._toVn(this.entity.childBirthDate);
        this.entity.idExpiryDate = this._toVn(this.entity.idExpiryDate);
        this.entity.driversLicenseIssueDate = this._toVn(this.entity.driversLicenseIssueDate);
        this.entity.driversLicenseExpiryDate = this._toVn(this.entity.driversLicenseExpiryDate);
        this._autoIdExpiry = this._calcIdExpiry();
        this.showContractForm = false;
        this.showSalaryForm = false;
        this.loadContracts();
        this.loadSalary();
        this.modalAddEdit.show();
      } else {
        this.notificationService.printErrorMessage(MessageContstants.GETDATA_ERR_MSG);
      }
    });
  }

  // chuyển chuỗi ISO/EN -> dd/MM/yyyy để picker hiển thị
  private _toVn(v: string): string {
    if (!v) return v;
    const m = moment(v, [moment.ISO_8601, FormatContstants.DATEEN, FormatContstants.DATEVN], true);
    return m.isValid() ? m.format(FormatContstants.DATEVN) : v;
  }

  saveChange(form: NgForm) {
    if (!form.valid) return;
    if (this.cccdFormatError) {
      this.notificationService.printErrorMessage('Số CCCD phải gồm đúng 12 chữ số.');
      return;
    }
    this.flagSave = true;
    const payload: Employee = { ...this.entity };
    payload.idType = 1;   // chỉ còn CCCD
    payload.idNumber = (this.entity.idNumber || '').trim() || null;
    // dateOfBirth/startDate: BE parse dd/MM/yyyy; các cột DateTime? gửi ISO
    payload.issueedDate = this._toIso(this.entity.issueedDate);
    payload.idExpiryDate = this._toIso(this.entity.idExpiryDate);
    payload.driversLicenseIssueDate = this._toIso(this.entity.driversLicenseIssueDate);
    payload.driversLicenseExpiryDate = this._toIso(this.entity.driversLicenseExpiryDate);

    const obs = this.entity.id == undefined
      ? this.employeeService.addHR(payload)
      : this.employeeService.updateHR(payload);

    obs.subscribe((res: ResponseValue<any>) => {
      if (res.code == '200' || res.code == '201') {
        this.modalAddEdit.hide();
        this.notificationService.printSuccessMessage(
          this.entity.id == undefined ? MessageContstants.CREATED_OK_MSG : MessageContstants.UPDATED_OK_MSG);
        this.SaveSuccess.emit(res.data);
      } else {
        this.notificationService.printErrorMessage(
          this.entity.id == undefined ? MessageContstants.CREATED_ERR_MSG : MessageContstants.UPDATED_ERR_MSG);
        this.flagSave = false;
      }
    }, () => { this.flagSave = false; });
  }

  // dd/MM/yyyy -> ISO yyyy-MM-ddT00:00:00 (cho cột DateTime? bind tự động ở BE)
  private _toIso(v: string): string {
    if (!v) return null;
    const m = moment(v, [FormatContstants.DATEVN, moment.ISO_8601], true);
    return m.isValid() ? m.format('YYYY-MM-DDT00:00:00') : null;
  }

  selectedDob(e) { this.entity.dateOfBirth = moment(e.start).format('DD/MM/YYYY'); this._refreshIdExpiry(); }
  selectedStart(e) { this.entity.startDate = moment(e.start).format('DD/MM/YYYY'); }
  selectedIssue(e) {
    this.entity.issueedDate = moment(e.start).format('DD/MM/YYYY');
    this._refreshIdExpiry();
    // gợi ý nơi cấp theo ngày cấp (chỉ khi đang trống hoặc đang là 1 giá trị gợi ý)
    if (!this.entity.issueedPlace || this.listIdIssuePlace.includes(this.entity.issueedPlace)) {
      const d = moment(e.start);
      this.entity.issueedPlace = !d.isBefore('2024-07-01') ? this.ID_PLACE_BCA
        : !d.isBefore('2021-01-01') ? this.ID_PLACE_QLHC : this.ID_PLACE_DKQL;
    }
  }
  selectedChild(e) { this.entity.childBirthDate = moment(e.start).format('DD/MM/YYYY'); }
  selectedIdExp(e) { this.entity.idExpiryDate = moment(e.start).format('DD/MM/YYYY'); }
  selectedDlIssue(e) { this.entity.driversLicenseIssueDate = moment(e.start).format('DD/MM/YYYY'); }
  selectedDlExp(e) { this.entity.driversLicenseExpiryDate = moment(e.start).format('DD/MM/YYYY'); }

  // ===== CCCD =====
  // Hết hạn theo Luật Căn cước: đổi thẻ khi đủ 14/25/40/60 tuổi; cấp trong 2 năm trước mốc
  // thì dùng tới mốc kế tiếp; cấp từ 58 tuổi -> không thời hạn (null).
  private _calcIdExpiry(): string {
    const dob = moment(this.entity?.dateOfBirth, FormatContstants.DATEVN, true);
    const iss = moment(this.entity?.issueedDate, FormatContstants.DATEVN, true);
    if (!dob.isValid() || !iss.isValid()) return null;
    for (const age of [14, 25, 40, 60]) {
      if (iss.isBefore(dob.clone().add(age - 2, 'years'))) return dob.clone().add(age, 'years').format('DD/MM/YYYY');
    }
    return null;
  }

  // chỉ ghi đè khi ô đang trống hoặc vẫn là giá trị tự tính lần trước (HR sửa tay thì giữ)
  private _refreshIdExpiry() {
    const calc = this._calcIdExpiry();
    if (!this.entity.idExpiryDate || this.entity.idExpiryDate === this._autoIdExpiry) this.entity.idExpiryDate = calc;
    this._autoIdExpiry = calc;
  }

  get idExpiryNone(): boolean {   // đủ dữ liệu mà không có mốc -> thẻ không thời hạn
    return !this.entity?.idExpiryDate
      && moment(this.entity?.dateOfBirth, FormatContstants.DATEVN, true).isValid()
      && moment(this.entity?.issueedDate, FormatContstants.DATEVN, true).isValid()
      && !this._calcIdExpiry();
  }

  get cccdFormatError(): boolean {
    const v = (this.entity?.idNumber || '').trim();
    return !!v && !/^\d{12}$/.test(v);
  }

  // Số CCCD: 3 số tỉnh + 1 số thế kỷ/giới tính (0/1 = Nam/Nữ 1900s, 2/3 = 2000s...) + 2 số cuối năm sinh
  get cccdWarning(): string {
    const v = (this.entity?.idNumber || '').trim();
    if (!/^\d{12}$/.test(v)) return null;
    const code = +v[3];
    const male = code % 2 === 0;
    const year = 1900 + Math.floor(code / 2) * 100 + +v.substr(4, 2);
    const diff: string[] = [];
    if (this.entity.sex != null && this.entity.sex !== male) diff.push(`giới tính theo số CCCD là ${male ? 'Nam' : 'Nữ'}`);
    const dob = moment(this.entity.dateOfBirth, FormatContstants.DATEVN, true);
    if (dob.isValid() && dob.year() !== year) diff.push(`năm sinh theo số CCCD là ${year}`);
    return diff.length ? 'Không khớp hồ sơ: ' + diff.join(', ') + '.' : null;
  }

  // ===== Hạn giấy tờ: đỏ = đã hết hạn, vàng = còn ≤ 30 ngày =====
  expiryDays(v: string): number {
    const m = moment(v, FormatContstants.DATEVN, true);
    return m.isValid() ? m.diff(moment().startOf('day'), 'days') : null;
  }
  expiryClass(v: string): string {
    const d = this.expiryDays(v);
    return d == null ? '' : d < 0 ? 'exp-expired' : d <= 30 ? 'exp-soon' : '';
  }

  // bỏ tick nuôi con nhỏ -> xóa ngày sinh con (khỏi gửi lệch)
  onToggleNursing() { if (!this.entity.isNursingChild) this.entity.childBirthDate = null; }

  onFileChanged(event) {
    if (event.target.files.length > 0 && this.entity?.id) {
      const file = event.target.files[0];
      this.busy = this.employeeService.uploadImage(this.entity, file).subscribe((res: ResponseValue<Employee>) => {
        if (res.code == '200' || res.code == '201') {
          this.pathImage = environment.apiUrl + res.data.imagePath.replace('~', '');
        } else {
          this.notificationService.printErrorMessage(MessageContstants.UPLOAD_ERR_MSG + '\n' + res.code);
        }
      });
    }
  }

  showFiles() {
    if (!this.entity?.id) return;
    this.viewAttachFiles = true;
    const item: Attachfiles = { frmName: 'EMPLOYEE', functionName: 'EMPLOYEE', refNo: this.entity.id.toString() };
    setTimeout(() => this.modalAttackFiles.edit(item, false), 50);
  }

  // ============ TAB 2 — HỢP ĐỒNG ============
  loadContracts() {
    if (!this.entity?.id) { this.listContracts = []; return; }
    this.contractService.getByEmployee(this.entity.id).subscribe((res: ResponseValue<EmployeeContract[]>) => {
      this.listContracts = (res.code == '200' || res.code == '201') ? (res.data || []) : [];
    });
  }

  addContract() {
    if (!this.entity?.id) return;
    this.contractEdit = {
      employeeId: this.entity.id, branchId: this.entity.branchId,
      workLocation: this.entity.workLocationName, isActived: true,
      contractDate: moment().format('DD/MM/YYYY')
    };
    this.showContractForm = true;
  }

  // chọn loại HĐ -> tự sinh số + prefill ngày theo chuỗi (TV/XĐ/KXĐ)
  onChangeContractType(typeId: number) {
    if (!typeId || !this.contractEdit) return;
    const code = this.listContractType.find(t => t.id == typeId)?.categoryCode;
    let lastEnd: any = null;
    this.listContracts.forEach(c => {
      if (c.endDate) { const m = moment(c.endDate); if (!lastEnd || m.isAfter(lastEnd)) lastEnd = m; }
    });
    let start = (code === 'CT01' || !lastEnd) ? moment() : lastEnd.clone().add(1, 'day');
    let end = null;
    if (code === 'CT01') end = start.clone().add(2, 'months').subtract(1, 'day');
    else if (code === 'CT02') end = start.clone().add(12, 'months').subtract(1, 'day');
    // CT03 (KXĐ) / CT04 (khoán) -> không tự đặt ngày kết thúc

    this.contractEdit.contractDate = moment().format('DD/MM/YYYY');
    this.contractEdit.effectiveDate = start.format('DD/MM/YYYY');
    this.contractEdit.endDate = end ? end.format('DD/MM/YYYY') : null;

    this.contractService.getNextNumber(this.entity.branchId, start.year(), typeId)
      .subscribe((res: ResponseValue<ContractNumberSuggestion>) => {
        if ((res.code == '200' || res.code == '201') && res.data) this.contractEdit.contractNumber = res.data.suggestedNumber;
      });
  }

  editContract(row: EmployeeContract) {
    this.contractEdit = {
      ...row,
      contractDate: this._toVn(row.contractDate),
      effectiveDate: this._toVn(row.effectiveDate),
      endDate: this._toVn(row.endDate)
    };
    this.showContractForm = true;
  }

  saveContract() {
    const c = this.contractEdit;
    if (!c?.contractTypeId || !c.contractNumber || !c.effectiveDate) {
      this.notificationService.printErrorMessage('Cần chọn loại HĐ, số HĐ và ngày bắt đầu.');
      return;
    }
    this.savingChild = true;
    const obs = c.id ? this.contractService.update(c) : this.contractService.add(c);
    obs.subscribe((res: ResponseValue<any>) => {
      this.savingChild = false;
      if (res.code == '200' || res.code == '201') {
        this.notificationService.printSuccessMessage(MessageContstants.CREATED_OK_MSG);
        this.showContractForm = false; this.contractEdit = null;
        this.loadContracts();
      } else this.notificationService.printErrorMessage(MessageContstants.CREATED_ERR_MSG);
    }, () => { this.savingChild = false; });
  }

  setActiveContract(row: EmployeeContract) {
    this.contractService.setActive(row.id, this.entity.id).subscribe((res: ResponseValue<any>) => {
      if (res.code == '200' || res.code == '201') this.loadContracts();
    });
  }

  deleteContract(row: EmployeeContract) {
    this.notificationService.printConfirmationDialog(MessageContstants.CONFIRM_DELETE_MSG, () => {
      this.contractService.delete(row.id, this.entity.id).subscribe((res: ResponseValue<any>) => {
        if (res.code == '200' || res.code == '201') this.loadContracts();
      });
    });
  }

  cancelContract() { this.showContractForm = false; this.contractEdit = null; }

  selectedCDate(e, field: 'contractDate' | 'effectiveDate' | 'endDate') {
    if (this.contractEdit) this.contractEdit[field] = moment(e.start).format('DD/MM/YYYY');
  }

  // ============ TAB 3 — LƯƠNG & BHXH ============
  loadSalary() {
    if (!this.entity?.id) { this.listSalary = []; return; }
    this.salaryService.getByEmployee(this.entity.id).subscribe((res: ResponseValue<EmployeeSalary[]>) => {
      this.listSalary = (res.code == '200' || res.code == '201') ? (res.data || []) : [];
    });
  }

  addSalary() {
    if (!this.entity?.id) return;
    this.salaryEdit = { employeeId: this.entity.id, isActived: true, effectiveDate: moment().format('DD/MM/YYYY') };
    this.showSalaryForm = true;
  }

  editSalary(row: EmployeeSalary) {
    this.salaryEdit = { ...row, effectiveDate: this._toVn(row.effectiveDate) };
    this.showSalaryForm = true;
  }

  saveSalary() {
    const s = this.salaryEdit;
    if (!s || (s.mainSalary == null && s.insuranceSalary == null)) {
      this.notificationService.printErrorMessage('Cần nhập lương cơ bản hoặc lương đóng BHXH.');
      return;
    }
    this.savingChild = true;
    const obs = s.id ? this.salaryService.update(s) : this.salaryService.add(s);
    obs.subscribe((res: ResponseValue<any>) => {
      this.savingChild = false;
      if (res.code == '200' || res.code == '201') {
        this.notificationService.printSuccessMessage(MessageContstants.CREATED_OK_MSG);
        this.showSalaryForm = false; this.salaryEdit = null;
        this.loadSalary();
      } else this.notificationService.printErrorMessage(MessageContstants.CREATED_ERR_MSG);
    }, () => { this.savingChild = false; });
  }

  setActiveSalary(row: EmployeeSalary) {
    this.salaryService.setActive(row.id, this.entity.id).subscribe((res: ResponseValue<any>) => {
      if (res.code == '200' || res.code == '201') this.loadSalary();
    });
  }

  deleteSalary(row: EmployeeSalary) {
    this.notificationService.printConfirmationDialog(MessageContstants.CONFIRM_DELETE_MSG, () => {
      this.salaryService.delete(row.id).subscribe((res: ResponseValue<any>) => {
        if (res.code == '200' || res.code == '201') this.loadSalary();
      });
    });
  }

  cancelSalary() { this.showSalaryForm = false; this.salaryEdit = null; }

  selectedSDate(e) { if (this.salaryEdit) this.salaryEdit.effectiveDate = moment(e.start).format('DD/MM/YYYY'); }

  trackingClass(row: EmployeeContract): string {
    if (!row.endDate) return 'text-muted';
    if (row.daysToExpire != null && row.daysToExpire < 0) return 'label label-default';
    if (row.isExpiringSoon) return 'label label-danger';
    if (row.daysToExpire != null && row.daysToExpire <= 30) return 'label label-warning';
    return 'label label-success';
  }

  OnHidden() { this.CloseModal.emit(); }
  closeModalFile() { this.viewAttachFiles = false; }
  saveSuccessFile(_event: any) { }
}
