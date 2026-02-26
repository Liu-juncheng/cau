export interface ScrapBottlePriceQuery extends PageQuery {
  cylinderSpec?: string; // 钢瓶规格
  manufactureYear?: number; // 出厂年份
  ownershipUnit?: string; // 产权单位
}

export interface ScrapBottlePriceVO extends BaseEntity {
  id: string | number;
  cylinderSpec: string; // 钢瓶规格
  manufactureYear: number; // 出厂年份
  ownershipUnit: string; // 产权单位
  recyclePrice: number | string; // 回收价格(人民币/瓶)
  remark: string; // 备注
}

export interface ScrapBottlePriceForm {
  id?: string | number;
  cylinderSpec: string; // 钢瓶规格
  manufactureYear: string; // 出厂年份
  ownershipUnit: string; // 产权单位
  recyclePrice: string; // 回收价格(人民币/瓶)
  includeBeforeYear?: boolean;
}
