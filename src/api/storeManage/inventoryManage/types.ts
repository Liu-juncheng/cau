export interface steelCylinderQuery extends PageQuery {
  commodityCode: string; // 产品编号
  commodityName:string;//产品名称
  status?: string; // 状态
  categoryId?: string; //分类id
  specification?: string; // 规格
  warehouseId?: number; // 仓库ID
  positionId?: number; // 仓位ID
  code: string;//助记码
}

export interface steelCylinderVO extends BaseEntity {
  /**
   * 主键ID
   */
  id?: number;

  /**
   * 品牌ID
   */
  brandId?: number;

  /**
   * 品牌名称
   */
  brandName?: string;

  /**
   * 分类ID
   */
  categoryId?: number;

  /**
   * 分类名称
   */
  categoryName?: string;

  /**
   * 商品编号（产品编码）
   */
  commodityCode?: string;

  /**
   * 商品ID
   */
  commodityId?: number;

  /**
   * 商品名称（产品名称）
   */
  commodityName?: string;

  /**
   * 预计入库数量
   */
  expectedInboundQuantity?: number;

  /**
   * 预计出库数量
   */
  expectedOutboundQuantity?: number;

  /**
   * 库存（现存量）
   */
  inventory?: number;

  /**
   * 仓位ID
   */
  positionId?: number;

  /**
   * 仓位名称
   */
  positionName?: string;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 门店ID
   */
  shopId?: number;

  /**
   * 商品规格编号
   */
  specCode?: string;

  /**
   * 商品规格ID
   */
  specId?: number;

  /**
   * 商品规格名称（规格型号）
   */
  specName?: string;

  /**
   * 供应商ID
   */
  supplierId?: number;

  /**
   * 供应商名称
   */
  supplierName?: string;

  /**
   * 单位（计量单位）
   */
  unit?: string;

  /**
   * 仓库ID
   */
  warehouseId?: number;

  /**
   * 仓库名称
   */
  warehouseName?: string;

  /**
   * 助记码
   */
  mnemonicCode?: string;

  /**
   * 可用量
   */
  availableQuantity?: number;
}

/**
 * 类别选项
 */
export interface CategoryOption {
  /**
   * 类别ID
   */
  categoryId: number;

  /**
   * 类别名称
   */
  categoryName: string;
}
