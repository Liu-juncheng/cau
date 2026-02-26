// src/api/gasCylinder/index.ts
import request from '@/utils/request';
import { stockQuery, stockVO } from './types';
import { AxiosPromise } from 'axios';

// 查询入库列表
export function getStock(query: stockQuery): AxiosPromise<stockVO[]> {
  return request({
    url: '/biz/erp/inbound',
    method: 'get',
    params: query
  });
}

// 获取入库详细信息
export function stockDetail(id: string | number) {
  return request({
    url: `/biz/erp/inbound/${id}`,
    method: 'get'
  });
}

// 新增入库
export function stockAdd(data: stockVO) {
  return request({
    url: '/biz/erp/inbound',
    method: 'post',
    data: data
  });
}

// 修改入库
export function stockUpdate(data: stockVO) {
  return request({
    url: `/biz/erp/inbound`,
    method: 'put',
    data: data
  });
}

// 删除入库
export function stockyDelete(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/inbound/${id}`,
    method: 'delete'
  });
}

// 入库-提交审核
export function stockCommit(id: string) {
  return request({
    url: `/biz/erp/inbound/commitAudit/${id}`,
    method: 'put'
  });
}

// 新增入库-单个明细项
export function stockItemAdd(warehouseReceiptId: string, data: stockVO) {
  return request({
    url: `/biz/erp/inbound/${warehouseReceiptId}/item`,
    method: 'post',
    data: data
  });
}

// 编辑入库单-单个明细项
export function stockyItemEdit(warehouseReceiptId: string, data: stockVO) {
  return request({
    url: `/biz/erp/inbound/${warehouseReceiptId}/item`,
    method: 'put',
    data: data
  });
}

// 删除入库单-单个明细项
export function stockyItemDelete(warehouseReceiptId: string, id: number | string) {
  return request({
    url: `/biz/erp/inbound/${warehouseReceiptId}/item/${id}`,
    method: 'delete'
  });
}
