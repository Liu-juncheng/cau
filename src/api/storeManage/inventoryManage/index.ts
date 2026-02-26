// src/api/gasCylinder/index.ts
import request from '@/utils/request';
import { steelCylinderQuery, steelCylinderVO, steelCylinderForm } from './types';
import { AxiosPromise } from 'axios';

// 查询库存列表
export function getInventory(query: steelCylinderQuery): AxiosPromise<steelCylinderVO[]> {
  return request({
    url: '/biz/erp/warehouse/store',
    method: 'get',
    params: query
  });
}

// 获取库存详细信息
export function inventoryDetail(id: string | number) {
  return request({
    url: '/gasCylinder/' + id,
    method: 'get'
  });
}

// 新增库存
export function inventoryAdd(data: steelCylinderForm) {
  return request({
    url: '/gasCylinder',
    method: 'post',
    data: data
  });
}

// 修改库存
export function inventoryUpdate(data: steelCylinderForm) {
  return request({
    url: '/gasCylinder',
    method: 'put',
    data: data
  });
}

// 删除库存
export function inventoryDelete(id: number | string | Array<number | string>) {
  return request({
    url: '/gasCylinder/' + id,
    method: 'delete'
  });
}
