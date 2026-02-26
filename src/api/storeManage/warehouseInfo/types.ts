export interface WarehouseInfoQuery extends PageQuery {
  name: string; // 仓库名称
  code: string; // 仓库编号
}

export interface WarehouseInfoVO extends BaseEntity {
  id: string | number;
  name: string; // 仓库名称
  code: string; // 仓库编号
  contact: string; // 仓库联系人
  tel: string; // 仓库联系电话
  cityCode: string; // 仓库城市编码
  districtCode: string; // 仓库区县编码
  streetCode: string; // 仓库街道/镇编码
}

export interface WarehouseInfoForm {
  id?: string | number;
  name: string; // 仓库名称
  code: string; // 仓库编号
  contact: string; // 仓库联系人
  tel: string; // 仓库联系电话
  cityCode: string; // 仓库城市编码
  districtCode: string; // 仓库区县编码
  streetCode: string; // 仓库街道/镇编码
}
