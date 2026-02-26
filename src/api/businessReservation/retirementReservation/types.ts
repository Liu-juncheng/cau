export interface RetirementReservationQuery extends PageQuery {
  customerNo?: string; // 客户编号
  gasAccountId?: string; // 燃气账户id
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  companyName?: string; // 单位名称
  creditCode?: string; // 社会统一信用代码
  status?: number; // 状态
}

export interface RetirementReservationVO extends BaseEntity {
  id?: number;
  customerNo?: string; // 客户编号
  customerId?: string; //客户id
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  idCardNo?: string; // 身份证号
  addressDetail?: string; // 详细地址
  floor?: string; // 楼层
  refundAmount?: number; // 退回保证金金额
  status?: number; // 状态(0待处理 1已完成 2已取消)
  companyName?: string; // 单位名称
  creditCode?: string; // 社会统一信用代码
  handlerName?: string; // 所属送气工名称
  shopId?: number; // 所属供应站
  workOrderId?: number; // 对应退户工单ID
  customerSignFile?: string; // 客户签字文件
  handlerSignFile?: string; // 经办人签字文件
  closeReceiptFile?: string; // 结单回执文件
  shop: {
    shopName: string; //供应站名称
  };
  workOrder: {
    handlerName: string; //处理人
    orderNo: string; //工单号
  };
}

export interface RetirementReservationForm {
  id?: number;
  customerNo?: string; // 客户编号
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  idCardNo?: string; // 身份证号
  addressDetail?: string; // 详细地址
  floor?: string; // 楼层
  refundAmount?: number; // 退回保证金金额
  status?: number; // 状态
  companyName?: string; // 单位名称
  creditCode?: string; // 社会统一信用代码
  handlerName?: string; // 所属送气工名称
  shopId?: number; // 所属供应站
  workOrderId?: number; // 对应退户工单ID
}
