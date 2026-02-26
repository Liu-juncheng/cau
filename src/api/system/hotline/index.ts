import request from '@/utils/request';
import { hotlineQuery, hotlineVO, hotlineForm } from './types';
import { AxiosPromise } from 'axios';

// 查询热线电话列表
export function getHotlineList(query: hotlineQuery): AxiosPromise<hotlineVO[]> {
  return request({
    url: '/biz/hotline/list',
    method: 'get',
    params: query
  });
}

// 获取热线电话详细信息
export function getHotlineDetail(id: string | number) {
  return request({
    url: '/biz/hotline/' + id,
    method: 'get'
  });
}

// 新增热线电话
export function addHotline(data: hotlineForm) {
  return request({
    url: '/biz/hotline',
    method: 'post',
    data: data
  });
}

// 修改热线电话
export function updateHotline(data: hotlineForm) {
  return request({
    url: '/biz/hotline',
    method: 'put',
    data: data
  });
}

// 删除热线电话
export function delHotline(id: number | string | Array<number | string>) {
  return request({
    url: '/biz/hotline/' + id,
    method: 'delete'
  });
}
