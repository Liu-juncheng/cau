/**
 * 仓库库存查询参数
 */
export interface WarehouseStoreQuery extends PageQuery {
  commodityCode?: string; // 产品编码
  categoryId?: number; // 类别ID
}

/**
 * 仓库库存VO - 基于后端BizWarehouseStoreVo
 */
export interface BizWarehouseStoreVo {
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
  id?: number;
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
   * 助记码（如果后端有提供）
   */
  mnemonicCode?: string;
  /**
   * 可用量（如果后端有提供）
   */
  availableQuantity?: number;
  [property: string]: any;
}

/**
 * 类别选项
 */
export interface CategoryOption {
  categoryId: number;
  categoryName: string;
}

