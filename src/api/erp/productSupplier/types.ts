export interface ProductSupplierQuery extends PageQuery {
  name: string; // 名称
}

export interface ProductSupplierVO extends BaseEntity {
  id: string | number;
  name: string; // 名称
  code: string; // 编号
  abbreviation: string; // 简称
  tel: string; // 联系店主
  contact: string; // 联系人
  email: string; // 邮箱
  createTime: string; // 创建时间
}

export interface ProductSupplierForm {
  id?: string | number;
  name: string; // 名称
  code: string; // 编号
  abbreviation: string; // 简称
  tel: string; // 联系店主
  contact: string; // 联系人
  email: string; // 邮箱
}
