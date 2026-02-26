export interface storeAreaQuery extends PageQuery {
  shopName?: string; // 门店名称
  status?: string;//状态
  shopType?: string;//类型
}

export interface storeAreaVO extends BaseEntity {
  id?: number; // 主键ID
  shopName?: string; // 门店名称
  shopShortName?: string; // 门店简称
  address?: string; // 详细地址
  phone?: string; // 联系电话
  type?: number; // 类型（1:政府 2:公司 3:供应站）
  status?: number; // 状态（0 正常 1 停用）
  parentId?: number; // 上级门店ID
  cityCode?: string; // 市级行政区划编码
  districtCode?: string; // 区县行政区划编码
  streetCode?: string; // 街道行政区划编码
  longitude?: number; // 经度
  latitude?: number; // 纬度
  coveragePolygon?: string; // 覆盖范围 GeoJSON Polygon
  remark?: string; // 备注
}

export interface storeAreaForm {
  id?: string;
  shopName?: string; // 门店名称
  shopShortName?: string; // 门店简称
  address?: string; // 详细地址
  phone?: string; // 联系电话
  type?: number; // 类型（1:政府 2:公司 3:供应站）
  status?: number; // 状态（0 正常 1 停用）
  parentId?: number; // 上级门店ID
  cityCode?: string; // 市级行政区划编码
  districtCode?: string; // 区县行政区划编码
  streetCode?: string; // 街道行政区划编码
  longitude?: number; // 经度
  latitude?: number; // 纬度
  deliveryPolygon?: string; // 覆盖范围 GeoJSON Polygon
  areaCodes:string[];//市区街道范围
  remark?: string; // 备注
}
