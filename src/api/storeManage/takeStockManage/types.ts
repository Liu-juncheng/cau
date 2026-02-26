export interface takeStockQuery extends PageQuery {
  code?: string; // 盘点单号
  operator?: string; // 盘点人
  status?: string; // 盘点状态
  pendingMyApproval?: boolean; // 待我审核
}

export interface takeStockVO extends BaseEntity {
  id: number;
  code: string; // 盘点单号
  operator: number; // 盘点人Id
  operatorName: string; // 盘点人名称
  scope: string | number; // 盘点范围
  positionIds: string; // 盘点计划位置
  positionNames: string; // 盘点计划位置名称
  startTime: string; // 盘点开始时间
  endTime: string; // 盘点结束时间
  progress: number; // 盘点进度数量
  progressPercent: number; // 盘点进度百分比
  preparedTime: string; // 制单时间(计划时间)
  status: number; // 盘点计划状态
  auditBy: number; // 审核人
  auditName: string; // 审核人姓名
  auditTime: string; // 审核时间
  auditRemark: string; // 审核备注
  total: number; // 盘点数量
  planId: number; // 盘库计划Id
  shopId: number; // 供应站Id
  shopName: string; // 供应站名称
  preparedBy: number; // 制单人
  preparedName: string; // 制单人姓名
  remark: string; // 备注
  auditInstanceId: string; //审批流程实例ID
  pendingApprovalTaskId: string; //当前用户待办审批任务ID
  statusName?: string; //盘点任务名称
  auditStatus: number; //审核状态
}

export interface takeStockForm {
  id?: number;
  operatorName?: string; // 盘点人
  operatorId?: string; //盘点人
  preparedTime?: string; // 计划日期
  planStartTime?: string; // 盘点计划开始时间
  planEndTime?: string; // 盘点计划结束时间
  scope?: string | number; // 盘点范围 0-全部 1-指定位置
  positionIds?: any[]; // 指定位置Ids
  positionNames?: string; // 指定位置名称,
  locations?: any[]; // 仓库/仓位
  remark?: string; //备注
  total?: number; //盘点数量
  progress?: number; // 盘点进度数量
  progressPercent: number; // 盘点进度百分比
  status?: string | number; //盘点状态
  statusName?: string | number; //盘点状态名称
  items?: InventoryOrderItemVo[]; //盘库单明细
  auditStatus?: number | string; //审核状态
  auditResult?: number | string; //审核结果
  auditRemark?: string; //审核意见
  checked?: string; //已盘
  unchecked?: string; //未盘
  surplus?: string; //盘盈
  loss?: string; //盘亏
}

export interface InventoryOrderItemVo {
  /**
   * 分类
   */
  categoryName?: string;
  /**
   * 分类Id
   */
  commodityCategoryId?: number;
  /**
   * 产品编码
   */
  commodityCode?: string;
  /**
   * 产品id
   */
  commodityId?: number;
  /**
   * 产品名称
   */
  commodityName?: string;
  /**
   * 规格Id
   */
  commoditySpecId?: number;
  /**
   * id
   */
  id?: number;
  /**
   * 盘库单Id
   */
  orderId?: number;
  /**
   * 数量
   */
  quantity?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 供应站Id
   */
  shopId?: number;
  /**
   * 规格
   */
  spec?: string;
  /**
   * 库存
   */
  stock?: number;
  /**
   * 盘库单Id
   */
  storeId?: number;
  /**
   * 单位
   */
  unit?: string;
  /**
   * 仓库Id
   */
  warehouseId?: number;
  /**
   * 仓库名称
   */
  warehouseName?: string;
  /**
   * 仓位Id
   */
  warehousePositionId?: number;
  /**
   * 仓位名称
   */
  warehousePositionName?: string;
}
