export interface transferQuery {
  auditEndTime?: string;
  /**
   * 审核时间范围
   */
  auditStartTime?: string;
  /**
   * 单号
   */
  code?: string;
  endTime?: string;
  /**
   * 调出仓库
   */
  fromWarehouseId?: number;
  /**
   * 排序的方向desc或者asc
   */
  isAsc?: string;
  /**
   * 排序列
   */
  orderByColumn?: string;
  /**
   * 当前页数
   */
  pageNum?: number;
  /**
   * 分页大小
   */
  pageSize?: number;
  /**
   * 是否只看待我审批
   */
  pendingMyApproval?: boolean;
  /**
   * 创建/制单时间范围
   */
  startTime?: string;
  /**
   * 状态
   */
  status?: number;
  /**
   * 调入仓库
   */
  toWarehouseId?: number;
  [property: string]: any;
}
