import request from '@/utils/request';
import { BottleReturnRecordQuery, BottleReturnRecordVO, BottleReturnRecordForm } from './types';
import { AxiosPromise } from 'axios';

// 查询钢瓶退瓶列表
export function getBottleReturnRecordList(query: BottleReturnRecordQuery): AxiosPromise<BottleReturnRecordVO[]> {
  return request({
    url: '/biz/bottleReturn/list',
    method: 'get',
    params: query
  });
}

// 获取钢瓶退瓶详细信息
export function getBottleReturnRecord(id: string | number) {
  return request({
    url: `/biz/bottle/return/record/${id}`,
    method: 'get'
  });
}

// 新增钢瓶退瓶
export function addBottleReturnRecord(data: BottleReturnRecordForm) {
  return request({
    url: '/biz/bottle/return/record',
    method: 'post',
    data: data
  });
}

// 修改钢瓶退瓶
export function updateBottleReturnRecord(data: BottleReturnRecordForm) {
  return request({
    url: '/biz/bottle/return/record',
    method: 'put',
    data: data
  });
}

// 删除钢瓶退瓶
export function delBottleReturnRecord(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/bottle/return/record/${id}`,
    method: 'delete'
  });
}
