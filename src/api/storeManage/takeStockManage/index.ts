// src/api/storeManage/checkManage/index.ts
import request from '@/utils/request';
import { takeStockQuery, takeStockVO, takeStockForm } from './types';
import { AxiosPromise } from 'axios';

// 查询盘库列表
export function getTakeStock(query: takeStockQuery): AxiosPromise<takeStockVO[]> {
  return request({
    url: '/biz/erp/inventory',
    method: 'get',
    params: query
  });
}

// 获取盘库单详细信息
export function takeStockDetail(id: string | number) {
  return request({
    url: `/biz/erp/inventory/${id}`,
    method: 'get'
  });
}


// 获取盘库单明细列表
export function takeStockItem(orderId: string | number, params?: any) {
  return request({
    url: `/biz/erp/inventory/${orderId}/item`,
    method: 'get',
    params
  });
}

// 新增盘库
export function takeStockAdd(data: takeStockForm) {
  return request({
    url: '/biz/erp/inventory',
    method: 'post',
    data: data
  });
}

// 修改盘库
export function takeStockUpdate(data: takeStockForm) {
  return request({
    url: '/biz/erp/warehouse/position',
    method: 'put',
    data: data
  });
}

// 删除盘库
export function takeStockDelete(id: number | string | Array<number | string>) {
  return request({
    url: '/check/' + id,
    method: 'delete'
  });
}

// 开始盘点
export function  takeStockStart(id: number | string) {
  return request({
    url: `/biz/erp/inventory/start/${id}`,
    method: 'put'
  });
}


// 单个盘点处理更新
export function takeStockInventory (data: takeStockForm) {
  return request({
    url: '/biz/erp/inventory/inventory',
    method: 'post',
    data: data
  });
}


// 盘点完成
export function  takeStockCompleted(orderId: number | string) {
  return request({
    url: `/biz/erp/inventory/completed/${orderId}`,
    method: 'put'
  });
}


// 盘点暂停
export function  takeStockPause(id: number | string) {
  return request({
    url: `/biz/erp/inventory/pause/${id}`,
    method: 'put'
  });
}


// 取消任务(盘点)
export function  takeStockCancel(orderId: number | string) {
  return request({
    url: `/biz/erp/inventory/pause/${orderId}`,
    method: 'put'
  });
}