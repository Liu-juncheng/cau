import request from '@/utils/request';
import { ProcessQuery, ProcessVO, ProcessForm } from './types';
import { AxiosPromise } from 'axios';

// 查询流程列表
export function listProcess(query: ProcessQuery): AxiosPromise<ProcessVO[]> {
  return request({
    url: '/biz/approval/process/list',
    method: 'get',
    params: query
  });
}

// 获取流程详细信息
export function getProcess(id: string | number): AxiosPromise<ProcessVO> {
  return request({
    url: `/biz/approval/process/${id}`,
    method: 'get'
  });
}

// 新增流程
export function addProcess(data: ProcessForm) {
  return request({
    url: '/biz/approval/process/saveWithNodes',
    method: 'post',
    data: data
  });
}

// 修改流程
export function updateProcess(data: ProcessForm) {
  return request({
    url: '/process',
    method: 'put',
    data: data
  });
}

// 修改流程
export function updateProcessStatus(data: { id: string | number; status: number }) {
  return request({
    url: `/biz/approval/process/status/${data.id}/${data.status}`,
    method: 'put',
    data
  });
}

// 删除流程
export function delProcess(ids: string | number | Array<string | number>) {
  return request({
    url: `/biz/approval/process/${ids}`,
    method: 'delete'
  });
}

// 获取审批人树结构
export function getReviewerTreeData() {
  return request({
    url: '/system/user/treeList',
    method: 'get',
    params: {
      enterpriseFlag: false
    }
  });
}

// 审批任务-同意
export function processTaskApprove(data: { id: string | number; comment: string }) {
  return request({
    url: `/biz/approval/task/approve/${data.id}`, 
    method: 'post',
    params: {                                    
      comment: data.comment,
    },
  });
}

// 审批任务-不同意
export function processTaskReject(data: { id: string | number; comment: string }) {
  return request({
    url: `/biz/approval/task/reject/${data.id}`, 
    method: 'post',
    params: {                                    
      comment: data.comment,
    },
  });
}


// 审批任务-不同意
export function processTaskAuditinfo(instanceId:string) {
  return request({
    url: `/biz/approval/task/instance/${instanceId}`, 
    method: 'get',
  });
}