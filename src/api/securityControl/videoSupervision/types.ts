export interface SysGroupVO {
  id: number;
  parentId: number;
  ancestors: string;
  name: string;
  orderNum: number;
  code: string;
  visible: number;
  deviceNum: number;
  children?: SysGroupVO[];
}

export interface SysDeviceVO {
  id: number;
  name: string;
  deviceCode: string;
  ip: string;
  startAddress: number;
  driverId: number;
  groupId: number;
  deptId: number;
  deptName: string;
  courierId: number;
  courierName: string;
  bizType: string;
  deviceType: number;
  onlineState: string;
  enable: number;
  visible: number;
  remark: string;
  createTime: string;
  updateTime: string;
  groupName: string;
  deviceTypeName: string;
  // 前端模拟字段
  url?: string;
  status?: string; // 视频状态
}

export interface DeviceQuery extends PageQuery {
  name?: string;
  deviceCode?: string;
  groupId?: number;
  deviceType?: number;
  onlineState?: string;
  enable?: number;
}
