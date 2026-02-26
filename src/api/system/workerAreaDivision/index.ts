import request from '@/utils/request';
import { workerAreaQuery, workerAreaVO, workerAreaForm } from './types';
import { AxiosPromise } from 'axios';

// 查询工人区域列表
export function listWorkerArea(query?: workerAreaQuery): AxiosPromise<workerAreaVO[]> {
  return request({
    url: '/biz/courier/list',
    method: 'get',
    params: query
  });
}

// 查询工人区域列表-包含最新定位
export function listWorkerPosition(query: workerAreaQuery): AxiosPromise<workerAreaVO[]> {
  return request({
    url: '/biz/courier/list-with-position',
    method: 'get',
    params: query
  });
}

// 查询单个工人的最新定位
export function getWorkerPosition(id: string): AxiosPromise<workerAreaVO[]> {
  return request({
    url: `/biz/courier/${id}/position`,
    method: 'get'
  });
}

// 获取工人区域详细信息
export function getWorkerArea(id: number | string): AxiosPromise<workerAreaVO> {
  return request({
    url: `/biz/courier/${id}`,
    method: 'get'
  });
}

// 新增工人区域
export function addWorkerArea(data: workerAreaForm): AxiosPromise<any> {
  return request({
    url: '/workerArea',
    method: 'post',
    data: data
  });
}

// 修改工人区域返回
export function updateWorkerArea(data: workerAreaForm): AxiosPromise<any> {
  return request({
    url: '/biz/courier',
    method: 'put',
    data: data
  });
}

// 删除工人区域
export function delWorkerArea(id: number | string | Array<number | string>): AxiosPromise<any> {
  return request({
    url: '/workerArea/' + id,
    method: 'delete'
  });
}

// 获取送气工的轨迹数据
export function listWorkerTrack(query: { id: string; startTime: string; endTime: string }): AxiosPromise<workerAreaVO[]> {
  return request({
    url: `/biz/courier/${query.id}/track`,
    method: 'get',
    params: query
  });
}
