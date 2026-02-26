/**
 * 概况统计数据项
 */
export interface OverviewSummaryVo {
  /** 总数 */
  count: number;
  /** 已完成数 */
  complete: number;
  /** 比例数据 */
  ratio: Record<string, number>;
}

/**
 * 订单概况统计结果
 */
export interface OrderOverviewResultVo {
  /** 订单概况统计 */
  orderSummary: OverviewSummaryVo;
  /** 工单概况统计 */
  workOrderSummary: OverviewSummaryVo;
}

/**
 * 店铺团队概况
 */
export interface ShopSummaryVo {
  /** 配送站id */
  shopId: number;
  /** 员工人数 */
  employees: number;
  /** 空瓶数量 */
  emptyCount: number;
  /** 满瓶数量 */
  fullCount: number;
}

/**
 * 钢瓶概况规格数据
 */
export interface GasCylinderSummaryVo {
  /** 商品分类名称 */
  specName: string;
  /** 总数 */
  total: number;
  /** 满瓶数量 */
  fullCount: number;
  /** 空瓶数量 */
  emptyCount: number;
}

/**
 * 配送员工单排名项
 */
export interface CourierRankingVo {
  /** 排名 */
  rowNo: number;
  /** 配送员id */
  courierId: number;
  /** 配送员名称 */
  courierName: string;
  /** 配送站id */
  shopId: number;
  /** 配送站名称 */
  shopName: string;
  /** 气瓶数量 */
  gasCount: number;
  /** 订单数量 */
  orderCount: number;
  /** 完成订单数量 */
  orderComplete: number;
  /** 工单数量 */
  workOrderCount: number;
  /** 完成工单数量 */
  workOrderComplete: number;
}

/**
 * 查询参数
 */
export interface OrderStatisticsQuery {
  /** 所属供应站 */
  shopId?: number | string;
  /** 开始时间 */
  startTime?: string;
  /** 结束时间 */
  endTime?: string;
}

/**
 * 送气工统计详情
 */
export interface CourierSummeryVo {
  /** 配送员id */
  courierId: number;
  /** 配送员名称 */
  courierName: string;
  /** 配送站id */
  shopId: number;
  /** 配送站名称 */
  shopName: string;
  /** 气瓶数量 */
  gasCount: number;
  /** 满瓶数 */
  fullGasCount: number;
  /** 空瓶数 */
  emptyGasCount: number;
  /** 订单数量 */
  orderCount: number;
  /** 完成订单数量 */
  orderComplete: number;
  /** 工单数量 */
  workOrderCount: number;
  /** 完成工单数量 */
  workOrderComplete: number;
  /** 收款总额 */
  totalReceipt: number;
  /** 总支出金额 */
  totalExpense: number;
}
