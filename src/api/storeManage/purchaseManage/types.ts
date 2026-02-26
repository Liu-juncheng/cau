/**
 * 采购单查询参数
 */
export interface PurchaseOrderQuery extends PageQuery {
  code?: string; // 采购单
  purchaserId?: string; //负责人id
  purchaserName?: string; // 负责人
  status?: string; // 状态
  pendingMyApproval?: boolean; // 待我审核
}

/**
 * 采购单详情项
 */
export interface BizPurchaseOrderItemBo {
  /**
   * 产品id
   */
  commoditySpecId?: number;
  id?: number;
  /**
   * 单价
   */
  price?: number;
  /**
   * 采购单id
   */
  purchaseId?: number;
  /**
   * 数量
   */
  quantity?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   *
   */
  productName?: string;
  /**
   * 产品规格
   */
  commodityId?: number; //产品id
  commodityCode?: string; //产品编码
  commodityName?: string; //产品名称
  warehouseId?: string; // 仓库id
  warehouseName?: string; //仓库名称
  code?: string; //产品编号
  name?: string; // 产品名称
  spec?: string; // 规格型号
  unit?: string; // 计量单位
  finalPrice?: number; //最终价格
}

/**
 * 采购单VO
 */
export interface PurchaseOrderVO extends BaseEntity {
  id?: number;
  /**
   * 采购单号
   */
  purchaseNo?: string;
  /**
   * 采购金额
   */
  purchaseAmount?: number;
  /**
   * 采购日期
   */
  purchaseTime?: string;
  /**
   * 状态
   */
  status?: string;
  /**
   * 负责人
   */
  purchaserName?: string;
  /**
   * 负责人ID
   */
  purchaserId?: number;
  /**
   * 负责人电话
   */
  purchaseTel?: string;
  /**
   * 供应站
   */
  shopName?: string;
  /**
   * 供应站ID
   */
  shopId?: number;
  /**
   * 供应商
   */
  supplierName?: string;
  /**
   * 供应商ID
   */
  supplierId?: number;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 创建人
   */
  createBy?: string;
  /**
   * 采购单项
   */
  code: string; //采购单编号
  items?: BizPurchaseOrderItemBo[];

  //待审批任务id
  pendingApprovalTaskId?: string;
  //采购单id-新增入参
  purchaseId?: string;
  //原始采购单id
  purchaseOrderId?: string;
}

/**
 * 采购单表单
 */
export interface PurchaseOrderForm {
  id?: number;
  /**
   * 采购人ID
   */
  purchaserId?: number | string;
  /**
   * 采购人名称
   */
  purchaserName?: string;
  /**
   * 采购人电话
   */
  purchaseTel?: string;
  /**
   * 采购时间
   */
  purchaseTime?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 供应站ID
   */
  shopId?: number;
  /**
   * 供应商ID
   */
  supplierId?: number;
  /**
   * 采购单项
   */
  items?: BizPurchaseOrderItemBo[];

  status?: boolean; //审核状态
  comment?: string; //审核意见
}
