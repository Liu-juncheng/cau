import request from '@/utils/request';
import { PurchaseOrderQuery, PurchaseOrderVO, PurchaseOrderForm } from './types';
import { AxiosPromise } from 'axios';

// 查询采购列表
export function getPurchaseOrderList(query?: PurchaseOrderQuery): AxiosPromise<PurchaseOrderVO[]> {
  return request({
    url: '/biz/erp/purchase',
    method: 'get',
    params: query
  });
}

// 获取采购详细信息
export function getPurchaseOrderDetail(id: string | number) {
  return request({
    url: `/biz/erp/purchase/${id}`,
    method: 'get'
  });
}

// 新增采购
export function addPurchaseOrder(data: PurchaseOrderForm) {
  return request({
    url: '/biz/erp/purchase',
    method: 'post',
    data: data
  });
}

// 修改采购
export function updatePurchaseOrder(data: PurchaseOrderForm) {
  return request({
    url: '/biz/erp/purchase',
    method: 'put',
    data: data
  });
}

// 删除采购单
export function deletePurchaseOrder(ids: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/purchase/${ids}`,
    method: 'delete'
  });
}

// 提交审核采购
export function auditCommitPurchaseOrder(id: string | number) {
  return request({
    url: `/biz/erp/purchase/commitAudit/${id}`,
    method: 'put'
  });
}

// 删除采购单明细列表-单个明细
export function deletePurchaseOrderItem(id: number | string) {
  return request({
    url: `/biz/erp/purchase/item/${id}`,
    method: 'delete'
  });
}
