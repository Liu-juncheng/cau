export interface workerAreaQuery extends PageQuery {
  name?: string; // 姓名
  mobile?: string; // 手机号
  employeeNo?: string; // 员工编号
  shopId?: number | string; //门店id
  status?: number; //状态（0 在职 1 离职）
}

export interface workerAreaVO extends BaseEntity {
  id: number; // 主键ID
  userId?: number; // 关联sys_user.user_id
  employeeNo?: string; // 员工编号
  name?: string; // 姓名
  mobile?: string; // 手机号
  idCard?: string; // 身份证号
  entryDate?: string; // 入职日期
  shopId?: number; // 所属门店ID
  shopName?: string; // 所属门店名称
  address?: string; // 住址
  carPlate?: string; // 车牌号
  education?: string; // 学历
  photoUrl?: string; // 照片URL
  deliveryPolygon?: string; // 配送范围 GeoJSON Polygon
  status?: number; // 状态（0 在职 1 离职）
  remark?: string; // 备注
  latestPosition?: {
    lat: number;
    lon: number;
  };
}

export interface workerAreaForm {
  id?: number;
  userId?: number; // 关联sys_user.user_id
  employeeNo?: string; // 员工编号
  name?: string; // 姓名
  mobile?: string; // 手机号
  idCard?: string; // 身份证号
  entryDate?: string; // 入职日期
  shopId?: number; // 所属门店ID
  address?: string; // 住址
  carPlate?: string; // 车牌号
  education?: string; // 学历
  photoUrl?: string; // 照片URL
  deliveryPolygon?: string; // 配送范围 GeoJSON Polygon
  areaCodes?: string[]; //区域返回
  status?: number; // 状态（0 在职 1 离职）
  remark?: string; // 备注
}
