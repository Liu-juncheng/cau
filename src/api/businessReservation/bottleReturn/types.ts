/**
 * 钢瓶退瓶记录查询参数
 */
export interface BottleReturnRecordQuery extends PageQuery {
  householderName?: string; // 户主姓名
  customerNo?: string; //客户编号
  contactMobile?: string; // 联系电话
  companyName?: string; // 单位名称
  creditCode?: string; // 社会统一信用代码
  status?: string; // 状态 0 待处理 1 已完成
}

/**
 * 钢瓶退瓶记录视图对象
 */
export interface BottleReturnRecordVO extends BaseEntity {
  id?: number; // 主键
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  idCardNo?: string; // 身份证号
  addressDetail?: string; // 详细地址
  gasUsage?: number; // 燃气用途
  gasUsageName?: string; // 燃气用途名称
  refundAmount?: number; // 退回保证金金额
  shopId?: number; // 所属供应站
  status?: number; // 状态(0待处理 1已完成)
  handlerId?: number; // 处理人员ID
  handlerName?: string; // 处理人员名称
  workOrderId?: number; // 对应钢瓶退瓶工单ID
  businessLicenseUrl?: string; // 营业执照照片
  customerSignFile?: string; // 客户签字文件
  handlerSignFile?: string; // 经办人签字文件
  cityName?: string; // 市名称
  districtName?: string; // 区县名称
  streetName?: string; // 街道名称
  villageName?: string; // 村名称
  returnQtyYsp355?: number; // 退瓶数量(YSP35.5)
  returnQtyYsp118?: number; // 退瓶数量(YSP118)
  returnReceiptFile?: string; // 退瓶回执文件
  shop: {
    shopName: string; //供应站名称
  };
  workOrder: {
    handlerName: string; //处理人
    orderNo: string; //工单号
  };
}

/**
 * 钢瓶退瓶记录表单对象
 */
export interface BottleReturnRecordForm {
  id?: number; // 主键
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  idCardNo?: string; // 身份证号
  addressDetail?: string; // 详细地址
  gasUsage?: number; // 燃气用途
  refundAmount?: number; // 退回保证金金额
  shopId?: number; // 所属供应站
  status?: number; // 状态(0待处理 1已完成)
  handlerId?: number; // 处理人员ID
  workOrderId?: number; // 对应钢瓶退瓶工单ID
  remark?: string; // 备注
  customerId?: number; // 客户ID
  gasAccountId?: number; // 退户燃气账户ID
  depositOrderId?: number; // 对应保证金单ID
  legalPersonName?: string; // 法人姓名
  creditCode?: string; // 社会统一信用代码
  landlinePhone?: string; // 座机号码
  floor?: string; // 楼层
  cityName?: string; // 市名称
  districtName?: string; // 区县名称
  streetName?: string; // 街道名称
  villageName?: string; // 村名称
  cityCode?: string; // 市编码
  districtCode?: string; // 区县编码
  streetCode?: string; // 街道编码
  villageCode?: string; // 村编码
  longitude?: number; // 经度
  latitude?: number; // 纬度
  businessLicenseUrl?: string; // 营业执照照片
  customerSignFile?: string; // 客户签字文件
  handlerSignFile?: string; // 经办人签字文件
  returnQtyYsp355?: number; // 退瓶数量(YSP35.5)
  returnQtyYsp118?: number; // 退瓶数量(YSP118)
}

/**
 * 钢瓶退瓶回收清单项
 */
export interface BottleReturnItemVO {
  id?: number; // ID
  recordId?: number; // 钢瓶退瓶记录ID
  cylinderNo?: string; // 气瓶编号
  cylinderSpec?: string; // 气瓶规格
  depositAmount?: number; // 气瓶保证金额
  manufactureMonth?: string; // 出厂年月
  ownershipUnit?: string; // 产权单位
}
