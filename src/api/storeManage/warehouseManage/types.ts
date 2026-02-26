export interface WarehouseQuery extends PageQuery {
  name?: string;        // 仓库名称
  contact?: string;     // 仓库联系人
  shopId?: number;      // 门店Id
  enable?: boolean;     // 状态
}

export interface WarehouseVO extends BaseEntity {
  id?: number;          // 主键ID
  address?: string;     // 仓库地址
  cityCode?: string;    // 仓库城市编码
  code?: string;        // 仓库编号
  contact?: string;     // 仓库联系人
  districtCode?: string;// 仓库区县编码
  introduction?: string;// 仓库描述
  latitude?: number;    // 仓库纬度
  longitude?: number;   // 仓库经度
  name?: string;        // 仓库名称
  shopId?: number;      // 门店Id
  streetCode?: string;  // 仓库街道/镇编码
  phone?: string;       // 仓库联系电话
  status?: string;      // 状态
  shopName?: string;    // 供应站名称
  enable?: boolean;     // 启用状态
  [property: string]: any;
}

export interface WarehouseForm {
  id?: number;          // 主键ID
  address?: string;     // 仓库地址
  cityCode?: string;    // 仓库城市编码
  code?: string;        // 仓库编号
  contact?: string;     // 仓库联系人
  districtCode?: string;// 仓库区县编码
  introduction?: string;// 仓库描述
  latitude?: number;    // 仓库纬度
  longitude?: number;   // 仓库经度
  name?: string;        // 仓库名称
  shopId?: number;      // 门店Id
  streetCode?: string;  // 仓库街道/镇编码
  phone?: string;       // 仓库联系电话
  status?: string;      // 状态
  enable?: boolean;     // 启用状态
  areaPathIds?: any[];  // 市区街道级联选择器的值（仅用于前端显示）
}
