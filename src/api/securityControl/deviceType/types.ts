import { SysItemTypeVO } from '../deviceItem/types';

export interface SysDeviceTypeVO {
  id: number | string; // 主键id
  parentId: number | string; // 父级id
  ancestors: string; // 祖级路径
  typeCode: string; // 类型编码
  name: string; // 类型名称
  itemNums: number; // 关联项数量
  children?: SysDeviceTypeVO[]; // 子级类型
  itemTypes?: SysItemTypeVO[]; // 关联项类型列表
}

export interface SysDeviceTypeForm {
  id?: number | string; // 主键id（新增可不传）
  parentId?: number | string; // 父级id
  ancestors?: string; // 祖级路径
  typeCode: string; // 类型编码
  name: string; // 类型名称
  itemTypes?: string[]; // 关联项类型id集合
}

export interface SysDeviceTypeQuery extends PageQuery {
  parentId?: number | string; // 父级id
  name?: string; // 类型名称
  typeCode?: string; // 类型编码
}

export interface DeviceTypeTreeVO extends SysDeviceTypeVO {
  label?: string; // 树节点显示名称
  value?: number | string; // 树节点值
}
