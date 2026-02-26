import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SysDeviceForm, SysDeviceQuery, SysDeviceVO, SysBatchGroupForm } from './types';

/**
 * 分页查询设备列表
 * @param query
 * @returns
 */
export function listDevice(query: SysDeviceQuery): AxiosPromise<{ rows: SysDeviceVO[]; total: number }> {
  return request({
    url: '/biz/device/list',
    method: 'get',
    params: query
  });
}

/**
 * 获取设备详情
 * @param id
 * @returns
 */
export function getDevice(id: number | string): AxiosPromise<SysDeviceVO> {
  return request({
    url: '/biz/device/detail',
    method: 'get',
    params: { id }
  });
}

/**
 * 新增设备
 * @param data
 * @returns
 */
export function addDevice(data: SysDeviceForm): AxiosPromise<void> {
  return request({
    url: '/biz/device',
    method: 'post',
    data: data
  });
}

/**
 * 修改设备
 * @param data
 * @returns
 */
export function updateDevice(data: SysDeviceForm): AxiosPromise<void> {
  return request({
    url: '/biz/device',
    method: 'put',
    data: data
  });
}

/**
 * 删除设备
 * @param id
 * @returns
 */
export function delDevice(id: number | string): AxiosPromise<void> {
  return request({
    url: `/biz/device/${id}`,
    method: 'delete'
  });
}

/**
 * 批量删除设备
 * @param ids
 * @returns
 */
export function batchDelDevice(ids: (number | string)[]): AxiosPromise<void> {
  return request({
    url: '/biz/device/batch',
    method: 'delete',
    data: ids
  });
}

/**
 * 批量启用设备
 * @param ids
 * @returns
 */
export function batchEnableDevice(ids: (number | string)[]): AxiosPromise<void> {
  return request({
    url: '/biz/device/batch/enable',
    method: 'put',
    data: ids
  });
}

/**
 * 批量禁用设备
 * @param ids
 * @returns
 */
export function batchDisableDevice(ids: (number | string)[]): AxiosPromise<void> {
  return request({
    url: '/biz/device/batch/disable',
    method: 'put',
    data: ids
  });
}

/**
 * 批量调整设备分组
 * @param data
 * @returns
 */
export function batchGroupDevice(data: SysBatchGroupForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/batch/group',
    method: 'put',
    data: data
  });
}
/**
 * 查询设备下的指标列表
 * @param deviceId
 * @returns
 */
export function getDeviceItemTypes(deviceId: number | string): AxiosPromise<any> {
  return request({
    url: '/biz/device/itemTypesByDeviceId',
    method: 'get',
    params: { deviceId }
  });
}

/**
 * 查询数据项列表
 * @param query
 * @returns
 */
export function listDeviceItem(query: any): AxiosPromise<any> {
  return request({
    url: '/biz/device/item/list',
    method: 'get',
    params: query
  });
}
