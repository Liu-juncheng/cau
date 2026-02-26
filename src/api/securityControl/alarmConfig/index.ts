import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SysAlarmConfigForm, SysAlarmConfigQuery, SysAlarmConfigVO } from './types';

/**
 * 查询报警配置列表
 * @param query
 * @returns
 */
export function listAlarmConfig(query: SysAlarmConfigQuery): AxiosPromise<{ rows: SysAlarmConfigVO[]; total: number }> {
  return request({
    url: '/alarm/config/list',
    method: 'get',
    params: query
  });
}

/**
 * 获取报警配置详情
 * @param id
 * @returns
 */
export function getAlarmConfig(id: number | string): AxiosPromise<SysAlarmConfigVO> {
  return request({
    url: '/alarm/config/getDetail',
    method: 'get',
    params: { id }
  });
}

/**
 * 新增报警配置
 * @param data
 * @returns
 */
export function addAlarmConfig(data: SysAlarmConfigForm): AxiosPromise<void> {
  return request({
    url: '/alarm/config',
    method: 'post',
    data: data
  });
}

/**
 * 修改报警配置
 * @param data
 * @returns
 */
export function updateAlarmConfig(data: SysAlarmConfigForm): AxiosPromise<void> {
  return request({
    url: '/alarm/config',
    method: 'put',
    data: data
  });
}

/**
 * 删除报警配置
 * @param id
 * @returns
 */
export function delAlarmConfig(id: number | string): AxiosPromise<void> {
  return request({
    url: '/alarm/config/delById',
    method: 'delete',
    params: { id }
  });
}
