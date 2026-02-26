import request from '@/utils/request';
import { workOrderQuery, workOrderVO, workOrderForm, AreaQuery, AreaVO, BottleRecycleItemForm, BottleRecycleItem } from './types';
import { AxiosPromise } from 'axios';

// 查询工单列表
export function getWorkOrderList(query?: workOrderQuery): AxiosPromise<workOrderVO[]> {
  return request({
    url: '/biz/gas/account/open/work-order/page',
    method: 'get',
    params: query
  });
}

// 获取工单详细信息
export function getWorkOrderDetail(id: string | number) {
  return request({
    url: `/biz/gas/account/open/work-order/${id}`,
    method: 'get'
  });
}

// 新增工单
export function addWorkOrder(data: workOrderForm) {
  return request({
    url: '/biz/work-order',
    method: 'post',
    data: data
  });
}

// 修改工单
export function updateWorkOrder(data: workOrderForm) {
  return request({
    url: '/biz/work-order',
    method: 'put',
    data: data
  });
}

// 删除工单
export function deleteWorkOrder(ids: number | string | Array<number | string>) {
  return request({
    url: `/biz/work-order/${ids}`,
    method: 'delete'
  });
}

// 指派工单
export function assignWorkOrder(data: workOrderForm) {
  return request({
    url: '/biz/gas/account/open/work-order/assign',
    method: 'post',
    data: data
  });
}

// 批量指派工单
export function batchAssignWorkOrder(data: { workOrderIds: Array<number | string>; handlerId: string | number }) {
  return request({
    url: '/biz/gas/account/open/work-order/assign/batch',
    method: 'post',
    data: data
  });
}

// 初审工单
export function preCheckComplete(data: workOrderForm) {
  return request({
    url: '/biz/gas/account/open/precheck/complete',
    method: 'post',
    data: data
  });
}

// 复审工单-复审第一步
export function recheckComplete(data: workOrderForm) {
  return request({
    url: '/biz/gas/account/open/recheck/audit',
    method: 'post',
    data: data
  });
}

// 复审第二步(不通过的情况下),流转到第一步
export function recheckFlowComplete(data: workOrderForm) {
  return request({
    url: '/biz/gas/account/open/recheck/complete',
    method: 'post',
    data: data
  });
}

// 废瓶回收工单类型-提交
export function bottleRecycleSave(data: workOrderForm) {
  return request({
    url: '/biz/bottleRecycle',
    method: 'put',
    data: data
  });
}

// 废瓶回收-回收清单修改
export function bottleRecycleItemsUpdate(data: BottleRecycleItem) {
  return request({
    url: '/app/bottleRecycle/items/update',
    method: 'post',
    data: data
  });
}

// 废瓶回收-完成工单
export function bottleRecycleItemsComplete(data: { recordId: string; workOrderId: string; customerPaid: boolean }) {
  return request({
    url: '/app/bottleRecycle/complete',
    method: 'post',
    data: data
  });
}

// 钢瓶退瓶-钢瓶退瓶清单
export function bottleReturnItemsUpdate(data: { recordId: string | number; items: BottleRecycleItem }) {
  return request({
    url: '/app/bottleReturn/items/update',
    method: 'post',
    data: data
  });
}

// 钢瓶退瓶-完成工单
export function bottleReturnComplete(data: { recordId: string; workOrderId: string; customerPaid: boolean }) {
  return request({
    url: '/app/bottleReturn/complete',
    method: 'post',
    data: data
  });
}

// 退户工单类型-提交更新
export function bottleCloseSave(data: workOrderForm) {
  return request({
    url: '/biz/gas/account/close',
    method: 'put',
    data: data
  });
}

// 退户-完成工单
export function bottleCloseComplete(data: { recordId: string | number; items: BottleRecycleItem }) {
  return request({
    url: '/app/gasAccountClose/complete',
    method: 'post',
    data: data
  });
}

//废弃工单
export function discardWorkOrder(data: { workOrderId: string | number; reason: string }) {
  return request({
    url: '/biz/gas/account/open/work-order/discard',
    method: 'post',
    data: data
  });
}

// 行政区域
export function areaTree(query?: AreaQuery): AxiosPromise<AreaVO[]> {
  return request({
    url: '/biz/area/tree',
    method: 'get',
    params: query
  });
}

//废弃工单
export function orderAssignShop(data: { workOrderId: string | number; shopId: string }) {
  return request({
    url: '/biz/gas/account/open/work-order/assign/shop',
    method: 'post',
    data: data
  });
}

// 更新燃气账户的地址
export function updateGasAccountAddress(data: workOrderForm) {
  return request({
    url: '/app/gasAccount/address',
    method: 'put',
    data: data
  });
}

//配件配送工单类型-提交(兜底完成)
export function accessoryWorkOrderSave(data: workOrderForm) {
  return request({
    url: '/app/accessory/work-order/complete',
    method: 'post',
    data: data
  });
}

// 查询用气协议和保证单,合同详细信息
export function queryContracts(contractNo: string): AxiosPromise<any> {
  return request({
    url: `/biz/asign/contracts/${contractNo}`,
    method: 'get'
  });
}
