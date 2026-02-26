export interface CommodityCategoryQuery {
  pageNum: number;
  pageSize: number;
  name?: string; // 分类名称
}

export interface CommodityCategoryVO {
  id: string | number;
  name: string;
  code?: string;
  type: number;
  typeName?: string;
  parentId?: string | number;
  status?: boolean;
  remark?: string;
  image?: string;
  children?: CommodityCategoryVO[];
}

export interface CommodityCategoryForm extends Partial<CommodityCategoryVO> {
  name?: string; // 分类名称
  code?: string; // 分类编码
  remark?: string; // 备注
  parentId?: string | number; // 父级id
}
//增删改查类型注入
declare module '@/cau/utils/index' {
  interface CRUDRegistry {
    commodityCategory: {
      query: CommodityCategoryQuery;
      form: CommodityCategoryForm;
      vo: CommodityCategoryVO;
    };
  }
}
