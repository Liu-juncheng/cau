import request from '@/utils/request';
import { PositionQuery, PositionVO, PositionForm } from './types';
import { AxiosPromise } from 'axios';

// 查询仓位列表
export function getPositionList(query: PositionQuery, warehouseId: string | number): AxiosPromise<PositionVO[]> {
  return request({
    url: `/biz/erp/warehouse/position/${warehouseId}`,
    method: 'get',
    params: query
  });
}

// 获取仓位详细信息
export function getPositionDetail(id: string | number): AxiosPromise<PositionVO> {
  return request({
    url: `/biz/store/position/${id}`,
    method: 'get'
  });
}

// 新增仓位
export function addPosition(data: PositionForm) {
  return request({
    url: '/biz/erp/warehouse/position',
    method: 'post',
    data: data
  });
}

// 修改仓位
export function updatePosition(data: PositionForm) {
  return request({
    url: '/biz/store/position',
    method: 'put',
    data: data
  });
}

// 删除仓位
export function delPosition(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/warehouse/position/${id}`,
    method: 'delete'
  });
}

// 获取下拉选项数据（模拟）
export function getPositionOptions() {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { value: '1', label: '仓位A' },
          { value: '2', label: '仓位B' },
          { value: '3', label: '仓位C' }
        ]
      });
    }, 100);
  });
}
