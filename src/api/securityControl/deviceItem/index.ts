import request from '@/utils/request';
import { SysItemTypeVO, SysItemTypeForm, SysItemTypeQuery } from './types';
import { AxiosPromise } from 'axios';

// 查询数据项分类列表
export function getDeviceItemList(query: SysItemTypeQuery): AxiosPromise<SysItemTypeVO[]> {
  return request({
    url: '/biz/device/item/list',
    method: 'get',
    params: query
  });
}

// 获取数据项分类详情
export function getDeviceItemDetail(id: number | string): AxiosPromise<SysItemTypeVO> {
  return request({
    url: '/biz/device/item/detail',
    method: 'get',
    params: { id }
  });
}

// 新增数据项分类
export function addDeviceItem(data: SysItemTypeForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/item',
    method: 'post',
    data: data
  });
}

// 修改数据项分类
export function updateDeviceItem(data: SysItemTypeForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/item',
    method: 'put',
    data: data
  });
}

// 删除数据项分类
export function delDeviceItem(id: number | string): AxiosPromise<void> {
  return request({
    url: '/biz/device/item/' + id,
    method: 'delete'
  });
}
