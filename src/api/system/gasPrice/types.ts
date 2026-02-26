export interface GasPriceQuery extends PageQuery {
  gasPrice?: string; // 气价(人民币/吨)
  priceDate?: string; // 日期
  policyRemark?: string; // 政策法规/说明
  remark?: string; // 备注
  beginDate?: string; // 起始日期(查询用)
  endDate?: string; // 截止日期(查询用)
}

export interface GasPriceVO extends BaseEntity {
  id: string | number; // 主键
  gasPrice: string; // 气价(人民币/吨)
  priceDate: string; // 日期
  policyRemark: string; // 政策法规/说明
  remark: string; // 备注
  createBy: string; // 创建者
  createTime: string; // 创建时间
}

export interface GasPriceForm {
  id?: string | number; // 主键
  gasPrice?: string; // 气价(人民币/吨)
  priceDate?: string; // 日期
  policyRemark?: string; // 政策法规/说明
  remark?: string; // 备注
}
