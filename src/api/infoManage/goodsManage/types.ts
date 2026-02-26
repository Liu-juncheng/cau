// 查询参数
export interface goodsQuery extends PageQuery {
  code?: string; // 编号
  Name?: string; // 产品名称
  categoryId?: string; // 产品类型
  salesStatus?: string; // 售卖状态
  showStatus?: string; // 显示状态
}

// 列表展示
export interface goodsVO extends BaseEntity {
  id: string | number;
  code: string; // 产品编号
  name: string; // 产品名称
  categoryName?: string; // 产品类型
  price?: number; // 价格
  salesStatus: string; // 售卖状态
  showStatus: string; // 显示状态
  inventory: number; // 库存
  createTime?: string; // 创建时间
}

// 商品规格
export interface BizMallSkuVo {
  /** 商品Id */
  commodityId?: number | string;
  /** 商品规格ID */
  commoditySpecId?: number;
  /** 主键ID */
  id?: number;
  /** 商品图片 */
  image?: string;
  /** 说明 */
  introduction?: string;
  /** 库存 */
  inventory?: number;
  /** 名称 */
  name?: string;
  /** 产地类型 1-国产；2-进口 */
  originType?: number;
  /** 价格 */
  price?: number;
  /** 商品SPU ID */
  spuId?: number;
  /** 商品SPU 名称 */
  spuName?: string;
 showStatus?:string //是否显示
}

// 表单新增/编辑
export interface goodsForm {
  id?: string | number;
  Name?: string; // 产品名称
  name?: string;//产品名称
  code: string; //产品编码
  commodityId?: number | string; //商品id
  picture?: number; //商品价格
  salesStatus?: boolean;//售卖状态
  showStatus?: boolean;//显示状态
  categoryId?: string; // 产品类型
  images?: string; // 图片
  skus?: BizMallSkuVo[]; // 产品规格列表
  details?: string; // 商品介绍
}
