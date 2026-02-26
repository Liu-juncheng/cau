import request from '@/utils/request';
import { WarehouseQuery, WarehouseVO, WarehouseForm } from './types';
import { AxiosPromise } from 'axios';

// 查询仓库列表
export function getWarehouseList(query?: WarehouseQuery): AxiosPromise<WarehouseVO[]> {
  return request({
    url: '/biz/erp/warehouse',
    method: 'get',
    params: query
  });
}

// 获取仓库详细信息
export function getWarehouseDetail(id: string | number) {
  return request({
    url: '/biz/erp/warehouse/' + id,
    method: 'get'
  });
}

// 新增仓库
export function addWarehouse(data: WarehouseForm) {
  return request({
    url: '/biz/erp/warehouse',
    method: 'post',
    data: data
  });
}

// 修改仓库
export function updateWarehouse(data: WarehouseForm) {
  return request({
    url: '/biz/erp/warehouse',
    method: 'put',
    data: data
  });
}

// 删除仓库
export function delWarehouse(id: number | string | Array<number | string>) {
  return request({
    url: '/biz/erp/warehouse/' + id,
    method: 'delete'
  });
}

// 查询仓库树
export function getWarehouseTreeList() {
  return request({
    url: '/biz/erp/warehouse/tree',
    method: 'get',
  });
}