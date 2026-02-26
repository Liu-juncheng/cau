export interface SysAlarmRecordQuery extends PageQuery {
  beginAlarmTime?: string; // 开始时间
  endAlarmTime?: string; // 结束时间
  configName?: string; // 告警类型 (模糊查询)
  content?: string; // 告警内容 (模糊查询)
  deviceName?: string; // 告警设备 (模糊查询)
  handlingStatus?: string; // 状态 0:待处理 1:已处理 2:已关闭
  deviceId?: number | string;
}

export interface SysAlarmRecordVO {
  id: number | string;
  alarmTime: string;
  deviceName: string; // 设备名称
  alarmCode: string; // 告警编码
  configName: string; // 告警类型
  content: string; // 告警内容
  handlingStatus: string; // 状态
}

export interface SysAlarmRecordForm {
  id: number | string;
  handlingStatus: string;
  handlingDescription?: string;
  handlerId?: string | number;
}
