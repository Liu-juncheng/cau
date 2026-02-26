export interface ProductQuery extends PageQuery {
  code?: string; // 产品编号
  name?: string; // 产品名称
  categoryType: string; //顶级分类
  categoryId?: string; //分类id
  status?: string; // 状态
}

export interface ProductVO extends BaseEntity {
  id?: number; // 主键ID
  brandId?: number; // 品牌ID
  brandName?: string; // 品牌名称
  categoryId?: string; // 分类ID
  categoryName?: string; // 分类名称
  code?: string; // 产品编号
  image?: string; // 产品图片
  introduction?: string; // 商品描述
  name?: string; // 产品名称
  specs?: BizCommoditySpecBo[]; //规格型号
  spec?: string; //规格型号
  status?: boolean; // 状态
}

export interface ProductForm {
  id?: number; // 主键ID
  brandId?: number; // 品牌ID
  brandName?: string; // 品牌名称
  categoryId?: string; // 分类ID
  categoryName?: string; // 分类名称
  mnemonicCode?: string; //助记码
  code?: string; // 商品编号
  image?: string; // 商品图片
  introduction?: string; // 商品描述
  name?: string; // 商品名称
  unit?: string; //计量单位

  status?: boolean; // 状态
  specs?: BizCommoditySpecBo[]; // 规格型号数组
}

// 规格型号数组
export interface BizCommoditySpecBo {
  code?: string; // 编号
  commodityId?: number; // 产品ID
  commodityName?: string; //产品名称
  commodityCode?: string; //产品编码
  id?: number; // 主键ID
  image?: string; // 图片
  unit?: string; //计量单位
  juBian?: string; // 聚变规格
  name?: string; // 名称
  remark?: string; // 备注
}
