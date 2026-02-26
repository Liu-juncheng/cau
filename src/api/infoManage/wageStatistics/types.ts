/**
 * 报表查询参数
 */
export interface BizCommissionReportQuery {
  reportName?: string; // 报表名称（模糊）
  startDate?: string; // 开始日期（含）
  endDate?: string; // 结束日期（含）
  status?: number; // 生成状态：0生成中 1生成完成 2生成失败
  pageSize?: number; // 分页大小
  pageNum?: number; // 当前页数
  orderByColumn?: string; // 排序列
  isAsc?: string; // 排序的方向desc或者asc
  dateRange?: string[]; // 日期范围（前端用）
}

/**
 * 报表明细项
 */
export interface BizCommissionReportItemVo {
  id?: string | number;
  reportId?: string | number;
  courierId?: string | number;
  courierName?: string;
  positionName?: string;
  deptId?: string | number;
  deptName?: string;
  orderCylinderAmount?: string | number;
  orderAccessoryAmount?: string | number;
  orderSubtotalAmount?: string | number;
  workPrecheckAmount?: string | number;
  workCloseAmount?: string | number;
  workRecycleAmount?: string | number;
  workRentalAmount?: string | number;
  workReturnAmount?: string | number;
  workSubtotalAmount?: string | number;
  complaintAttitudeAmount?: string | number;
  complaintNoUpstairsAmount?: string | number;
  complaintSlowAmount?: string | number;
  complaintWrongItemAmount?: string | number;
  complaintOtherAmount?: string | number;
  complaintSubtotalAmount?: string | number;
  totalAmount?: string | number;
  manualDeductAmount?: string | number;
}

/**
 * 报表明细项查询参数
 */
export interface BizCommissionReportItemQuery {
  reportId: number | string; // 报表ID（必选）
  courierId?: number | string; // 送气工ID（单个）
  courierIds?: (number | string)[]; // 送气工ID列表
  courierName?: string; // 送气工姓名（模糊）
  deptId?: number | string; // 部门/门店ID （单个）
  deptIds?: (number | string)[]; // 部门/门店ID列表
  pageSize?: number; // 分页大小
  pageNum?: number; // 当前页数
  orderByColumn?: string; // 排序列
  isAsc?: string; // 排序的方向desc或者asc
}

/**
 * 报表详情VO
 */
export interface BizCommissionReportVo {
  id?: number | string;
  reportName?: string;
  templateId?: number;
  templateName?: string;
  startDate?: string;
  endDate?: string;
  totalAmount?: number;
  remark?: string;
  items?: BizCommissionReportItemVo[] | null;
}

/**
 * 新增报表表单
 */
export interface BizCommissionReportForm {
  reportName: string; // 报表名称
  templateId: number; // 提成模板ID
  startDate: string; // 统计周期开始日期
  endDate: string; // 统计周期结束日期
  remark?: string; // 备注
}

/**
 * 编辑报表表单
 */
export interface BizCommissionReportUpdateForm extends BizCommissionReportForm {
  id: string | number; // 报表ID
}

/**
 * 报表列表分页响应
 */
export interface TableDataInfoBizCommissionReportVo {
  total: number;
  rows: BizCommissionReportVo[];
  code: number;
  msg: string;
}

/**
 * 报表详情响应
 */
export interface RBizCommissionReportVo {
  code: number;
  msg: string;
  data: BizCommissionReportVo;
}

/**
 * 报表明细项列表分页响应
 */
export interface TableDataInfoBizCommissionReportItemVo {
  total: number;
  rows: BizCommissionReportItemVo[];
  code: number;
  msg: string;
}

/**
 * 扣款信息
 */
export interface BizCommissionDeductionVo {
  id?: number;
  reportItemId?: number;
  reportId?: number;
  summary?: string;
  amount?: number;
  remark?: string;
  courierName?: string;
}

/**
 * 扣款查询参数
 */
export interface BizCommissionDeductionQuery {
  reportItemId?: number; // 按报表明细查询
  pageSize?: number; // 分页大小
  pageNum?: number; // 当前页数
  orderByColumn?: string; // 排序列
  isAsc?: string; // 排序的方向desc或者asc
}

/**
 * 扣款列表分页响应
 */
export interface TableDataInfoBizCommissionDeductionVo {
  total: number;
  rows: BizCommissionDeductionVo[];
  code: number;
  msg: string;
}

/**
 * 新增扣款表单
 */
export interface BizCommissionDeductionForm {
  reportItemId: number;
  reportId: number;
  summary: string;
  amount: number;
  remark?: string;
}
