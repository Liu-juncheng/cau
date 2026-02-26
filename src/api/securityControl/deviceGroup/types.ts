export interface SysGroupVO {
  /**
   * 分组ID
   */
  id: number;
  /**
   * 父级ID
   */
  parentId: number;
  /**
   * 祖级列表
   */
  ancestors: string;
  /**
   * 分组名称
   */
  name: string;
  /**
   * 显示顺序
   */
  orderNum: number;
  /**
   * 分组编码
   */
  code: string;
  /**
   * 可见状态
   */
  visible: number;
  /**
   * 设备数量
   */
  deviceNum: number;
  /**
   * 子分组
   */
  children?: SysGroupVO[];
}

export interface SysGroupForm {
  /**
   * 分组ID
   */
  id?: number | string;
  /**
   * 父级ID
   */
  parentId?: number | string;
  /**
   * 祖级列表
   */
  ancestors?: string;
  /**
   * 分组名称
   */
  name: string;
  /**
   * 显示顺序
   */
  orderNum?: number;
  /**
   * 分组编码
   */
  code: string;
  /**
   * 可见状态
   */
  visible?: number;
}

export interface SysGroupQuery extends PageQuery {
  /**
   * 分组名称
   */
  name?: string;
  /**
   * 父级ID
   */
  parentId?: number;
  /**
   * 分组编码
   */
  code?: string;
  /**
   * 可见状态
   */
  visible?: number;
}
