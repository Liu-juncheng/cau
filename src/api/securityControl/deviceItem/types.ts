export interface SysItemTypeVO {
  id: number | string; // 主键id
  itemType: string; // 项类型
  itemName: string; // 项名称
  unit: string; // 单位
  energyType: string; // 能源类型
}

export interface SysItemTypeForm {
  id?: number | string; // 主键id（新增可不传）
  itemType: string; // 项类型
  itemName: string; // 项名称
  unit: string; // 单位
  energyType: string; // 能源类型
}

export interface SysItemTypeQuery extends PageQuery {
  itemType?: string; // 项类型
  itemName?: string; // 项名称
  energyType?: string; // 能源类型
}
