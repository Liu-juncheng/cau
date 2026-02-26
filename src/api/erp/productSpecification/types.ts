export interface ProductSpecificationQuery {
  commodityId?: number; //产品id
  name?: string;
  code?: string;
}

export interface ProductSpecificationVO {
  /**
   * 产品分类Id
   */
  categoryId?: number;
  /**
   * 产品分类名称
   */
  categoryName?: string;
  /**
   * 编号
   */
  code?: string;
  /**
   * 商品编号
   */
  commodityCode?: string;
  /**
   * 商品ID
   */
  commodityId?: number;
  /**
   * 商品名称
   */
  commodityName?: string;
  /**
   * 主键ID
   */
  id?: number;
  /**
   * 图片
   */
  image?: string;
  /**
   * 聚变规格
   */
  juBian?: string;
  /**
   * 名称
   */
  name?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 单位
   */
  unit?: string;
}

export interface ProductSpecificationForm {
  /**
   * 产品分类Id
   */
  categoryId?: number;
  /**
   * 产品分类名称
   */
  categoryName?: string;
  /**
   * 编号
   */
  code?: string;
  /**
   * 商品编号
   */
  commodityCode?: string;
  /**
   * 商品ID
   */
  commodityId?: number;
  /**
   * 商品名称
   */
  commodityName?: string;
  /**
   * 主键ID
   */
  id?: number;
  /**
   * 图片
   */
  image?: string;
  /**
   * 聚变规格
   */
  juBian?: string;
  /**
   * 名称
   */
  name?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 单位
   */
  unit?: string;
  [property: string]: any;
}
