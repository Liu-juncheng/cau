import request from '@/utils/request';
import { deliveryQuery, deliveryVO, deliveryForm } from './types';
import { AxiosPromise } from 'axios';

// 查询出库列表
export function getDelivery(query: deliveryQuery): AxiosPromise<deliveryVO[]> {
  return request({
    url: '/biz/erp/outbound',
    method: 'get',
    params: query
  });
}

// 获取出库详细信息
export function deliveryDetail(id: string | number) {
  return request({
    url: `/biz/erp/outbound/${id}`,
    method: 'get'
  });
}

// 新增出库
export function deliveryAdd(data: deliveryForm) {
  return request({
    url: '/biz/erp/outbound',
    method: 'post',
    data: data
  });
}

// 修改出库
export function deliveryUpdate(data: deliveryForm) {
  return request({
    url: '/biz/erp/outbound',
    method: 'put',
    data: data
  });
}

// 删除出库
export function deliveryDelete(id: number | string | Array<number | string>) {
  return request({
    url: '/gasCylinder/' + id,
    method: 'delete'
  });
}

// 出库-提交审核
export function deliveryCommit(id: string) {
  return request({
    url: `/biz/erp/outbound/commitAudit/${id}`,
    method: 'put'
  });
}

// 删除出库-出库单个明细
export function deliveryItemDelete(orderId: string, id: number | string) {
  return request({
    url: `/biz/erp/outbound/${orderId}/item/${id}`,
    method: 'delete'
  });
}

// 获取指定仓库指定规格的库存数量
export function deliveryStock(warehouseId: string | number, specId: string | number) {
  return request({
    url: `/biz/erp/warehouse/store/${warehouseId}/spec/${specId}`,
    method: 'get'
  });
}
