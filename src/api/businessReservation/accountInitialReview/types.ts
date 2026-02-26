export interface AccountInitialReviewQuery extends PageQuery {
  gasUsage: string; // 燃气用途
  householderName: string; // 户主姓名
  contactMobile: string; // 联系电话
  idCardNo: string; // 身份证号
  cityCode: string; // 市编码
  districtCode: string; // 区县编码
  streetCode: string; // 街道编码
  addressDetail: string; // 详细地址
  companyName: string; // 单位名称
  creditCode: string; // 社会统一信用代码
  status: string; // 状态(0待指派 1待审核 2初审通过)
}

export interface AccountInitialReviewVO extends BaseEntity {
  id: string | number;
  gasUsage: string; // 燃气用途
  householderName: string; // 户主姓名
  contactMobile: string; // 联系电话
  idCardNo: string; // 身份证号
  cityCode: string; // 市编码
  districtCode: string; // 区县编码
  streetCode: string; // 街道编码
  addressDetail: string; // 详细地址
  longitude: number; // 经度
  latitude: number; // 纬度
  floor: string; // 楼层
  landlinePhone: string; // 座机号码
  businessLicenseUrl: string; // 营业执照照片
  legalPersonName: string; // 法人姓名
  companyName: string; // 单位名称
  creditCode: string; // 社会统一信用代码
  applyCustomerIdCard: string; // 申请客户身份证号
  status: number; // 状态(0待指派 1待审核 2初审通过)
  cutOffValvePhoto: string; // 切断阀照片
  flameProtectionPhoto: string; // 熄火保护装置照片
  workOrderId: number; // 绑定初审工单号
  courierId: number; // 所属送气工
  shopId: number; // 所属供应站
  remark: string; // 备注
  shop:{
    shopName: string; //供应站名称
  },
  workOrder: {
    handlerName: string; //处理人
    orderNo: string; //工单号
  }
}

export interface AccountInitialReviewForm {
  id?: string | number;
  gasUsage: string; // 燃气用途
  householderName: string; // 户主姓名
  contactMobile: string; // 联系电话
  idCardNo: string; // 身份证号
  cityCode: string; // 市编码
  districtCode: string; // 区县编码
  streetCode: string; // 街道编码
  addressDetail: string; // 详细地址
  longitude: number; // 经度
  latitude: number; // 纬度
  floor: string; // 楼层
  landlinePhone: string; // 座机号码
  businessLicenseUrl: string; // 营业执照照片
  legalPersonName: string; // 法人姓名
  companyName: string; // 单位名称
  creditCode: string; // 社会统一信用代码
  applyCustomerIdCard: string; // 申请客户身份证号
  status: number; // 状态(0待指派 1待审核 2初审通过)
  cutOffValvePhoto: string; // 切断阀照片
  flameProtectionPhoto: string; // 熄火保护装置照片
  workOrderId: number; // 绑定初审工单号
  courierId: number; // 所属送气工
  shopId: number; // 所属供应站
  remark: string; // 备注
}
