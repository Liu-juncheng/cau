export interface PositionQuery extends PageQuery {
  name?: string; // 名称
  code?: string; // 编号
}

export interface PositionVO extends BaseEntity {
  id: string | number;
  name: string; // 名称
  code: string; // 编号
}

export interface PositionForm {
  id?: string | number;
  name: string; // 名称
  code: string; // 编号
}
