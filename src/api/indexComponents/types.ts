// 调拨单请求参数接口
export interface TransferRequest {
  /**
   * 审核结束时间
   */
  auditEndTime?: string;
  /**
   * 审核开始时间
   */
  auditStartTime?: string;
  /**
   * 单号
   */
  code?: string;
  /**
   * 结束时间
   */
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
   * 开始时间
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

// 调拨单响应数据接口
export interface TransferResponse {
  code: number;
  msg: string;
  data: {
    rows: TransferItem[];
    total: number;
    pageNum: number;
    pageSize: number;
    size: number;
    startRow: number;
    endRow: number;
    pages: number;
    prePage: number;
    nextPage: number;
    isFirstPage: boolean;
    isLastPage: boolean;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
    navigatePages: number;
    navigatepageNums: number[];
    navigateFirstPage: number;
    navigateLastPage: number;
  };
}

// 调拨单项接口
export interface TransferItem {
  /**
   * 主键
   */
  id: number;
  /**
   * 调拨单号
   */
  code: string;
  /**
   * 调出仓库ID
   */
  fromWarehouseId: number;
  /**
   * 调出仓库名称
   */
  fromWarehouseName: string;
  /**
   * 调入仓库ID
   */
  toWarehouseId: number;
  /**
   * 调入仓库名称
   */
  toWarehouseName: string;
  /**
   * 调拨数量
   */
  totalQuantity: number;
  /**
   * 状态
   */
  status: number;
  /**
   * 状态名称
   */
  statusName: string;
  /**
   * 制单人ID
   */
  creatorId: number;
  /**
   * 制单人名称
   */
  creatorName: string;
  /**
   * 制单时间
   */
  createTime: string;
  /**
   * 审核人ID
   */
  auditorId?: number;
  /**
   * 审核人名称
   */
  auditorName?: string;
  /**
   * 审核时间
   */
  auditTime?: string;
  /**
   * 备注
   */
  remark?: string;
  [property: string]: any;
}
