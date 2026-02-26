import request from '@/utils/request';
import { RetirementReservationQuery, RetirementReservationVO, RetirementReservationForm } from './types';
import { AxiosPromise } from 'axios';

// 查询退户预约列表
export function getRetirementReservationList(query: RetirementReservationQuery): AxiosPromise<RetirementReservationVO[]> {
  return request({
    url: '/biz/gas/account/close/list',
    method: 'get',
    params: query
  });
}

// 获取退户预约详细信息
export function getRetirementReservation(id: string | number) {
  return request({
    url: `/biz/gas/account/close/${id}`,
    method: 'get'
  });
}

// 新增退户预约
export function addRetirementReservation(data: RetirementReservationForm) {
  return request({
    url: '/retirementReservation',
    method: 'post',
    data: data
  });
}

// 修改退户预约
export function updateRetirementReservation(data: RetirementReservationForm) {
  return request({
    url: '/retirementReservation',
    method: 'put',
    data: data
  });
}

// 删除退户预约
export function delRetirementReservation(id: number | string | Array<number | string>) {
  return request({
    url: '/retirementReservation/' + id,
    method: 'delete'
  });
}

// 获取审核状态选项
export function getReviewStatusOptions() {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { value: '0', label: '待审核' },
          { value: '1', label: '审核通过' },
          { value: '2', label: '审核不通过' }
        ]
      });
    }, 100);
  });
}
