// 查询参数（Query）
export interface ScrapBottleRecoveryQuery extends PageQuery {
  customerNo?: string; // 客户编号
  householderName?: string; // 户主姓名
  contactMobile?: string; // 联系电话
  companyName?: string; // 单位名称
  creditCode?: string; // 社会统一信用代码
  cityCode?: string; // 市编码
  districtCode?: string; // 区县编码
  streetCode?: string; // 街道编码
  villageCode?: string; // 村编码
  status?: string; // 状态(0待处理 1已完成)
}

// 列表返回（VO）
export interface ScrapBottleRecoveryVO extends BaseEntity {
  id?: number; // 主键
  addressDetail?: string; // 详细地址
  businessLicenseUrl?: string; // 营业执照照片
  cityCode?: string; // 市编码
  cityName?: string; // 市名称
  companyName?: string; // 单位名称
  contactMobile?: string; // 联系电话
  creditCode?: string; // 社会统一信用代码
  customerId?: number; // 客户ID
  customerNo?: string; // 客户编号
  customerPayStatus?: number; // 客户收款状态
  customerSignFile?: string; // 客户签字文件
  districtCode?: string; // 区县编码
  districtName?: string; // 区县名称
  floor?: string; // 楼层
  gasUsage?: number; // 燃气用途
  handlerId?: number; // 处理人员ID
  handlerName?: string; // 处理人员名称
  handlerSignFile?: string; // 经办人签字文件
  householderName?: string; // 户主姓名
  idCardNo?: string; // 身份证号
  landlinePhone?: string; // 座机号码
  latitude?: number; // 纬度
  legalPersonName?: string; // 法人姓名
  longitude?: number; // 经度
  oldBottleQuantity?: number; // 旧瓶数量
  payQrCodeUrl?: string; // 收款二维码地址
  remark?: string; // 备注
  shopId?: number; // 所属供应站
  status?: number; // 状态
  streetCode?: string; // 街道编码
  streetName?: string; // 街道名称
  totalRecycleAmount?: string; // 回收总金额
  villageCode?: string; // 村编码
  villageName?: string; // 村名称
  recycleReceiptFile?: string; // 回收回执文件
  shop: {
    shopName: string; //供应站名称
  };
  workOrder: {
    handlerName: string; //处理人
    orderNo: string; //工单号
  };
}
// 表单字段（Form）
export interface ScrapBottleRecoveryForm {
  id?: number; // 主键
  addressDetail?: string; // 详细地址
  businessLicenseUrl?: string; // 营业执照照片
  cityCode?: string; // 市编码
  cityName?: string; // 市名称
  companyName?: string; // 单位名称
  contactMobile?: string; // 联系电话
  creditCode?: string; // 社会统一信用代码
  customerId?: number; // 客户ID
  customerNo?: string; // 客户编号
  customerPayStatus?: number; // 客户收款状态
  customerSignFile?: string; // 客户签字文件
  districtCode?: string; // 区县编码
  districtName?: string; // 区县名称
  floor?: string; // 楼层
  gasUsage?: number; // 燃气用途
  handlerId?: number; // 处理人员ID
  handlerName?: string; // 处理人员名称
  handlerSignFile?: string; // 经办人签字文件
  householderName?: string; // 户主姓名
  idCardNo?: string; // 身份证号
  landlinePhone?: string; // 座机号码
  latitude?: number; // 纬度
  legalPersonName?: string; // 法人姓名
  longitude?: number; // 经度
  oldBottleQuantity?: number; // 旧瓶数量
  payQrCodeUrl?: string; // 收款二维码地址
  remark?: string; // 备注
  shopId?: number; // 所属供应站
  status?: number; // 状态
  streetCode?: string; // 街道编码
  streetName?: string; // 街道名称
  totalRecycleAmount?: string; // 回收总金额
  villageCode?: string; // 村编码
  villageName?: string; // 村名称
}
