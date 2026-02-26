import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { SysAlarmRecordQuery, SysAlarmRecordVO, SysAlarmRecordForm } from './types';

/**
 * 查询报警记录列表
 * @param query
 * @returns
 */
export function listAlarmRecord(query: SysAlarmRecordQuery): AxiosPromise<{ rows: SysAlarmRecordVO[]; total: number }> {
  return request({
    url: '/alarm/record/list',
    method: 'get',
    params: query
  });
}

/**
 * 获取报警记录详情
 * @param id
 * @returns
 */
export function getAlarmRecord(id: number | string): AxiosPromise<SysAlarmRecordVO> {
  return request({
    url: '/alarm/record/getDetail',
    method: 'get',
    params: { id }
  });
}

/**
 * 修改报警记录 (处理)
 * @param data
 * @returns
 */
export function updateAlarmRecord(data: SysAlarmRecordForm): AxiosPromise<void> {
  return request({
    url: '/alarm/record',
    method: 'put',
    data: data
  });
}
