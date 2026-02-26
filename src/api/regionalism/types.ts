export interface geogOV {
  id?: string;
  tenantId?: string;
  parentId?: number;
  level?: number;
  name?: string;
  code?: string;
  mergerName?: string;
  delFlag?: string;
}

export interface geogForm {
  countryId?: string | number;
  name: string;
  code?: string;
}

export interface regionQuery extends PageQuery {
  countryId?: number | string;
  regionName?: string;
  areaName?: string;
  leaderId?: number[] | string[];
  locationIds: number[] | string[];
  leaderName?: string;
  countryName?: string;
  provinceName?: string;
  cityName?: string;
  mergerName?: string;
  hasLeader?: boolean;
  remark?: string;
  orderByColumn?: string;
  isAsc?: string;
}

export interface regionVO extends BaseEntity {
  id?: string;
  regionName?: string;
  areaName?: string;
  orgCount?: number;
  remark?: string;
  leaderIds?: number[];
  leaderNames?: string[];
  locationIds?: number[];
  countryNames?: string;
  provinceNames?: string;
  cityNames?: string;
  key?: string;
  label?: string;
  locationId?: string;
}

export interface regionFormatVO {
  id: string;
  label: string;
  parentId: string;
  level: string | number;
  mergerName: string;
}

export interface regionForm {
  id?: string;
  regionName?: string;
  areaName?: string;
  sortNo?: number;
  remark?: string;
  leaderIds?: number[];
  locationIds?: number[];
}

export interface RegionAllocationQuery {
  countryName?: string;
  provinceName?: string;
  cityName?: string;
  regionName?: string;
  regionIds?: number[];
  userId?: string;
  hasLeader?: boolean;
}

export interface RegionAllocationForm {
  regionIds: number[];
  userId: string;
  countryName?: string;
  provinceName?: string;
  cityName?: string;
  regionName?: string;
  hasLeader?: false;
}
