import request from '@/utils/request';
import { complaintQuery, complaintVO, complaintForm } from './types';
import { AxiosPromise } from 'axios';

// 查询投诉列表
export function getComplaintList(query: complaintQuery): AxiosPromise<complaintVO[]> {
  return request({
    url: '/biz/complaint/list',
    method: 'get',
    params: query
  });
}

// 获取投诉详细信息
export function getComplaintDetail(id: string | number) {
  return request({
    url:  `/biz/complaint/${id}`,
    method: 'get'
  });
}

// 回复投诉
export function replyComplaint(data: complaintForm) {
  return request({
    url: '/biz/complaint/reply',
    method: 'post',
    data: data
  });
}
