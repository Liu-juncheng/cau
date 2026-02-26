export interface SysDeviceQuery extends PageQuery {
  name?: string; // 设备名称
  deviceCode?: string; // 设备编码
  deviceType?: number | string; // 设备类型
  enable?: number | string; // 是否可用
  onlineState?: string; // 在线状态
  binding?: string; // 绑定状态
  onlineStatus?: string; // 在线状态
  groupId?: number | string; // 分组ID
  deptId?: number | string; // 部门ID
  bizType?: string; // 业务类型
}

export interface SysDeviceForm {
  id?: number | string; // 主键ID
  name: string; // 设备名称
  deviceCode: string; // 设备编码
  deviceType?: number | string; // 设备类型
  deviceTypeName?: string; // 设备类型名称
  groupId?: number | string; // 分组ID
  userId?: number | string; // 绑定用户ID
  groupName?: string; // 分组名称
  deptId?: number | string; // 部门ID
  deptName?: string; // 部门名称
  courierId?: number | string; // 送气工ID
  courierName?: string; // 送气工名称
  bizType?: string; // 业务类型
  enable?: number; // 是否可用 1启用 0禁用
  onlineState?: string; // 在线状态
  remark?: string; // 备注
}

export interface SysDeviceVO extends SysDeviceForm, BaseEntity {}

export interface SysBatchGroupForm {
  ids: (number | string)[];
  groupId: number | string;
}
