import request from '@/utils/request';
import { transferQuery } from './types';
import { AxiosPromise } from 'axios';
//列表查询
export function transfer(query: transferQuery) {
  return request({
    url: `/biz/erp/transfer`,
    method: 'get',
    params: query
  });
}
//详情查询
export function transferGet(data) {
  return request({
    url: `/biz/erp/transfer/${data.id}`,
    method: 'get'
  });
}
//新增调拨单
export function transferPost(data: transferQuery) {
  return request({
    url: `/biz/erp/transfer`,
    method: 'post',
    data: data
  });
}
//编辑调拨单
export function transferPut(data: transferQuery) {
  return request({
    url: `/biz/erp/transfer`,
    method: 'put',
    data: data
  });
}
//删除调拨单
export function transferDelete(data) {
  return request({
    url: `/biz/erp/transfer/${data.id}`,
    method: 'delete'
  });
}
//删除调拨单单项
export function transferDeleteId(data) {
  return request({
    url: `/biz/erp/transfer/${data.orderId}/item/${data.id}`,
    method: 'delete'
  });
}
//提交审核调拨单
export function commitAudit(data) {
  return request({
    url: `/biz/erp/transfer/commitAudit/${data.id}`,
    method: 'put'
  });
}
//获取指定仓库指定规格的库存
export function store_warehouseId(data) {
  return request({
    url: `/biz/erp/warehouse/store/${data.warehouseId}/spec/${data.specId}`,
    method: 'get'
  });
}
//审批任务(同意)
export function approveId(data) {
  return request({
    url: `/biz/approval/task/approve/${data.id}`,
    method: 'post',
    data: {
      comment: data.comment
    }
  });
}
//审批任务(拒绝)
export function rejectId(data) {
  return request({
    url: `/biz/approval/task/reject/${data.id}`,
    method: 'post',
    data: {
      comment: data.comment
    }
  });
}
//审批任务列表
export function instanceId(data) {
  return request({
    url: `/biz/approval/task/instance/${data.instanceId}`,
    method: 'get'
  });
}
