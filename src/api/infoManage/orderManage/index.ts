import request from '@/utils/request';
import { OrderQuery, OrderVO, OrderForm } from './types';
import { AxiosPromise } from 'axios';

// 查询订单列表
export function getOrderList(query: OrderQuery): AxiosPromise<OrderVO[]> {
  return request({
    url: '/mall/orderManage/',
    method: 'get',
    params: query
  });
}

// 获取订单详细信息
export function orderDetail(id: string | number) {
  return request({
    url: '/order/' + id,
    method: 'get'
  });
}

// 新增订单
export function orderAdd(data: OrderForm) {
  return request({
    url: '/order',
    method: 'post',
    data: data
  });
}

// 修改订单
export function orderUpdate(data: OrderForm) {
  return request({
    url: '/order',
    method: 'put',
    data: data
  });
}

// 删除订单
export function orderDelete(id: number | string | Array<number | string>) {
  return request({
    url: '/order/' + id,
    method: 'delete'
  });
}



// 获取订单状态选项
export function getOrderStatusOptions() {
  return request({
    url: '/mall/orderManage/orderStatus',
    method: 'get'
  });
}

// 获取取消订单审核状态选项
export function getCancelAuditStatusOptions() {
  return request({
    url: '/mall/orderManage/cancelAuditStatus',
    method: 'get'
  });
}
