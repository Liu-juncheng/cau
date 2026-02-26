import request from '@/utils/request';
import { SysDeviceTypeVO, SysDeviceTypeForm, SysDeviceTypeQuery } from './types';
import { AxiosPromise } from 'axios';

// 查询设备类型列表
export function getDeviceTypeList(query: SysDeviceTypeQuery): AxiosPromise<SysDeviceTypeVO[]> {
  return request({
    url: '/biz/device/type/list',
    method: 'get',
    params: query
  });
}

// 获取设备类型详细信息
export function getDeviceTypeDetail(id: number): AxiosPromise<SysDeviceTypeVO> {
  return request({
    url: '/biz/device/type/getDetail',
    method: 'get',
    params: { id }
  });
}

// 新增设备类型
export function addDeviceType(data: SysDeviceTypeForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/type',
    method: 'post',
    data: data
  });
}

// 修改设备类型
export function updateDeviceType(data: SysDeviceTypeForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/type',
    method: 'put',
    data: data
  });
}

// 删除设备类型
export function delDeviceType(id: number): AxiosPromise<void> {
  return request({
    url: '/biz/device/type/delById',
    method: 'delete',
    params: { id }
  });
}

// 获取树结构
export function getDeviceTypeTree(): AxiosPromise<SysDeviceTypeVO[]> {
  return request({
    url: '/biz/device/type/tree',
    method: 'get'
  });
}
