import request from '@/utils/request';
import { storeAreaQuery, storeAreaVO, storeAreaForm } from './types';
import { AxiosPromise } from 'axios';

// 查询门店区域列表
export function listStoreArea(query: storeAreaQuery): AxiosPromise<storeAreaVO[]> {
  return request({
    url: '/biz/shop/list',
    method: 'get',
    params: query
  });
}

// 获取门店区域详细信息
export function getStoreArea(id: number | string): AxiosPromise<storeAreaVO> {
  return request({
    url: `/biz/shop/${id}`,
    method: 'get'
  });
}

// 新增门店区域
export function addStoreArea(data: storeAreaForm): AxiosPromise<any> {
  return request({
    url: '/storeArea',
    method: 'post',
    data: data
  });
}

// 修改门店区域
export function updateStoreArea(data: storeAreaForm): AxiosPromise<any> {
  return request({
    url: '/biz/shop',
    method: 'put',
    data: data
  });
}

// 删除门店区域
export function delStoreArea(id: number | string | Array<number | string>): AxiosPromise<any> {
  return request({
    url: '/storeArea/' + id,
    method: 'delete'
  });
}
