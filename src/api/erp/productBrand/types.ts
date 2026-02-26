export interface ProductBrandQuery extends PageQuery {
  name?: string; // 品牌名称
}

export interface ProductBrandVO extends BaseEntity {
  id: number | string;
  name: string; // 商品名称
  code: string; // 商品编号
  brandId?: number; // 品牌ID
  categoryId?: number; // 分类ID
  createBy: string; // 创建人
  createTime: string; // 创建时间
}

export interface ProductBrandForm {
  id?: number | string;
  name: string; // 商品名称
  code: string; // 商品编号
}
