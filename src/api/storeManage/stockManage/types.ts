/**
 * 入库单查询参数
 */
export interface stockQuery extends PageQuery {
  /**
   * 入库单编号
   */
  code?: string;

  /**
   * 仓库名称
   */
  wareHouseName?: string;

  /**
   * 供应商名称
   */
  supplierName?: string;

  /**
   * 状态
   */
  status?: string;

  /**
   * 采购单编号
   */
  purchaseOrderCode?: string;
  pendingMyApproval?: boolean;
  supplierId?: string;
  warehouseId?: string;
  source?: string;
}

/**
 * 入库单返回数据
 */
export interface stockVO extends BaseEntity {
  /**
   * 入库单来源
   */
  source?: string;
  sourceName?: string;
  /**
   * 入库金额
   */
  amount?: number;
  /**
   * 审核人
   */
  auditBy?: number;
  /**
   * 审核人姓名
   */
  auditName?: string;
  /**
   * 审核时间
   */
  auditTime?: string;
  /**
   * 入库单编号
   */
  code?: string;
  /**
   * id
   */
  id?: number;
  /**
   * 入库单明细
   */
  items?: BizInboundOrderItemVo[];
  /**
   * 制单人
   */
  preparedBy?: number;
  /**
   * 制单人姓名
   */
  preparedName?: string;
  /**
   * 制单时间
   */
  preparedTime?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 供应商ID
   */
  supplierId?: number;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 入库总数
   */
  total?: number;
  /**
   * 仓库ID
   */
  wareHouseId?: number;
  /**
   * 仓库名称
   */
  wareHouseName?: string;
  /**
   * 仓库ID (兼容字段)
   */
  warehouseId?: number;
  /**
   * 入库类型
   */
  type?: string;
  /**
   * 审核状态 (审核时使用)
   */
  status?: boolean;
  /**
   * 审核意见 (审核时使用)
   */
  comment?: string;

  //审批任务id
  pendingApprovalTaskId?: string;
  //获取审核信息的id
  auditInstanceId?: string;
}

/**
 * 入库单表单数据
 */
export interface StockFormData {
  /**
   * 入库单ID
   */
  id?: number | null;
  /**
   * 入库单编号
   */
  code?: string;
  /**
   * 供应商ID
   */
  supplierId?: string | number;
  /**
   * 供应商名称
   */
  supplierName?: string;
  /**
   * 仓库ID
   */
  warehouseId?: string | number;
  /**
   * 仓库ID (后端兼容字段名)
   */
  wareHouseId?: string | number;
  /**
   * 制单人姓名
   */
  preparedName?: string;
  /**
   * 入库类型
   */
  type?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 入库单明细项
   */
  items?: BizInboundOrderItemVo[];
  /**
   * 审核状态 (审核时使用: true-通过, false-不通过)
   */
  status?: boolean;
  /**
   * 审核意见 (审核时使用)
   */
  comment?: string;
}

/**
 * 入库物品
 */
export interface BizInboundOrderItemVo {
  /**
   * 金额
   */
  amount?: number;
  /**
   * 产品分类名称
   */
  categoryName?: string;
  /**
   * 产品分类Id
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
   * 商品规格
   */
  commoditySpecId?: number;
  /**
   * id
   */
  id?: string;
  /**
   * 价格
   */
  price?: number;
  /**
   * 采购单编号
   */
  purchaseOrderCode?: string;
  /**
   * 采购单ID
   */
  purchaseOrderId?: number;
  /**
   * 采购单明细ID
   */
  purchaseOrderItemId?: number;
  /**
   * 数量
   */
  quantity?: number;
  /**
   * 入库单Id
   */
  receiptId?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 序号
   */
  seq?: number;
  /**
   * 规格
   */
  spec?: string;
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
  warehousePositionId?: number | null;
  /**
   * 仓位名称
   */
  warehousePositionName?: string;
  /**
   * 现存量
   */
  currentStock?: number;
  storeId?: string; //库存id
  //采购单id-新增入参
  purchaseId?: string;
}
