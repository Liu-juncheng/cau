export interface BottleRentalQuery extends PageQuery {
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  companyName?: string; // 单位名称
  creditCode?: string; // 社会统一信用代码
  status?: string; // 审核状态 0 未完成 1 已完成
}

export interface BottleRentalVO extends BaseEntity {
  id?: number; // 主键
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  idCardNo?: string; // 身份证号
  addressDetail?: string; // 详细地址
  gasUsage?: number; // 燃气用途
  gasUsageName?: string; // 燃气用途名称
  totalAmount?: number; // 租赁总金额
  shopId?: number; // 所属供应站
  status?: number; // 状态
  courierId?: number; // 送气工ID
  workOrderId?: number; // 工单ID
  businessLicenseUrl?: string; // 营业执照照片
  customerSignFile?: string; // 客户签名文件
  handlerSignFile?: string; // 经办人签名文件
  cityName?: string; // 市名称
  districtName?: string; // 区县名称
  streetName?: string; // 街道名称
  villageName?: string; // 村名称
  shop: {
    shopName: string; //供应站名称
  };
  workOrder: {
    handlerName: string; //处理人
    orderNo: string; //工单号
  };
}

export interface BottleRentalForm {
  id?: number; // 主键
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  idCardNo?: string; // 身份证号
  addressDetail?: string; // 详细地址
  gasUsage?: number; // 燃气用途
  qtyYsp355?: number; // YSP35.5租用数量
  qtyYsp118?: number; // YSP118租用数量
  totalAmount?: number; // 租赁总金额
  shopId?: number; // 所属供应站
  status?: number; // 状态
  courierId?: number; // 送气工ID
  workOrderId?: number; // 工单ID
  remark?: string; // 备注
  customerId?: number; // 租赁客户ID
  gasAccountId?: number; // 租赁燃气账户ID
  depositOrderId?: number; // 对应保证单ID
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
  customerSignFile?: string; // 客户签名文件
  handlerSignFile?: string; // 经办人签名文件
}
