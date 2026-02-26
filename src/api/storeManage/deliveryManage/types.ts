// 出库单查询参数
export interface deliveryQuery extends PageQuery {
  code?: string; // 出库单号
  shopId?: number; // 供应站ID
  status?: string; // 状态
  mallOrderCode?: string; // 关联单号
  pendingMyApproval?: boolean; // 待我审核
}

// 出库单VO
export interface deliveryVO extends BaseEntity {
  id?: number;
  code?: string; // 出库单编号
  shopId?: number; // 部门ID
  shopName?: string; // 部门名称（供应站）
  mallOrderCode?: string; // 关联工单编号
  workOrderId?: number; // 关联工单ID
  status?: string; // 状态
  total?: number; // 出库总数
  amount?: number; // 出库金额
  outboundType?: string; // 出库类型
  preparedBy?: number; // 制单人
  preparedName?: string; // 制单人姓名
  preparedTime?: string; // 制单时间（出库时间）
  applyUserId?: number; // 申请人ID
  applyUserName?: string; // 申请人名称
  auditBy?: number; // 审核人
  auditName?: string; // 审核人姓名
  auditRemark?: string; // 审核备注
  auditTime?: string; // 审核时间
  remark?: string; // 备注
  items?: BizOutboundOrderItemVo[]; // 出库单明细
  //审批任务id
  pendingApprovalTaskId?: string;
  //获取审核信息的id
  auditInstanceId?: string;
}

// 出库单表单
export interface deliveryForm {
  id?: number;
  code?: string; // 出库单编号
  shopId?: number; // 部门ID
  mallOrderCode?: string; // 关联工单编号
  workOrderId?: number; // 关联工单ID
  applyUserId?: number; // 申请人ID
  remark?: string; // 备注
  items?: BizOutboundOrderItemVo[]; // 出库单明细
}

// 出库物品
export interface BizOutboundOrderItemVo {
  id?: number;
  orderId?: number; // 出库单Id
  commodityId?: number; // 产品id
  commodityCode?: string; // 产品编码
  commodityName?: string; // 产品名称
  commodityCategoryId?: number; // 产品分类Id
  categoryName?: string; // 产品分类名称
  commoditySpecId?: number; // 商品规格
  spec?: string; // 规格
  specId?: string; //规格id
  unit?: string; // 单位
  quantity?: number; // 数量
  price?: number; // 价格
  amount?: number; // 金额
  warehouseId?: number; // 仓库Id
  warehouseName?: string; // 仓库名称
  positionId?: number; // 仓位Id
  warehousePositionName?: string; // 仓位名称
  storeId?: number; // 库存Id
  remark?: string; // 备注
}
