import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SysGroupVO, SysGroupForm, SysGroupQuery } from './types';

/**
 * 分页查询分组列表
 * @param query
 * @returns
 */
export function getGroupList(query: SysGroupQuery): AxiosPromise<any> {
  return request({
    url: '/biz/device/group/list',
    method: 'get',
    params: query
  });
}

/**
 * 获取分组详情
 * @param id
 * @returns
 */
export function getGroupDetail(id: number | string): AxiosPromise<SysGroupVO> {
  return request({
    url: '/biz/device/group/getDetail',
    method: 'get',
    params: { id }
  });
}

/**
 * 新增分组
 * @param data
 * @returns
 */
export function addGroup(data: SysGroupForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/group',
    method: 'post',
    data: data
  });
}

/**
 * 修改分组
 * @param data
 * @returns
 */
export function updateGroup(data: SysGroupForm): AxiosPromise<void> {
  return request({
    url: '/biz/device/group',
    method: 'put',
    data: data
  });
}

/**
 * 删除分组
 * @param id
 * @returns
 */
export function delGroup(id: number | string): AxiosPromise<void> {
  return request({
    url: '/biz/device/group/delById',
    method: 'delete',
    params: { id }
  });
}

/**
 * 获取树结构
 * @returns
 */
export function getGroupTree(): AxiosPromise<SysGroupVO[]> {
  return request({
    url: '/biz/device/group/tree',
    method: 'get'
  });
}
