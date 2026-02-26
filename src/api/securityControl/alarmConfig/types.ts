export interface SysAlarmConfigQuery extends PageQuery {
  name?: string; // 规则名称
  deviceId?: number | string; // 设备ID
  itemType?: string; // 数据项类型
  alarmType?: string; // 报警类型
}

export interface SysAlarmConfigForm {
  id?: number | string;
  name: string; // 规则名称
  deviceId: number | string; // 设备ID
  itemType: string; // 数据项
  alarmType: string; // 报警类型
  baseVal: number | string; // 基准值
  repeatTime: number; // 重复推送间隔
  handlerId: string | number[]; // 通知人员 
  remark?: string; // 备注
  enable: number; // 启用状态
  bizType?: string;
}

export interface SysAlarmConfigVO extends SysAlarmConfigForm, BaseEntity {
  deviceName?: string;
  itemName?: string;
  handlerNames?: string;
  updateTime?: string;
}
