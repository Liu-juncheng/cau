import request from '@/utils/request';
import { WarehouseInfoQuery, WarehouseInfoVO, WarehouseInfoForm } from './types';
import { AxiosPromise } from 'axios';

// 查询仓库信息列表
export function getWarehouseInfoList(query: WarehouseInfoQuery): AxiosPromise<WarehouseInfoVO[]> {
  return request({
    url: '/biz/store/warehouse/info/list',
    method: 'get',
    params: query
  });
}

// 获取仓库信息详细信息
export function getWarehouseInfoDetail(id: string | number): AxiosPromise<WarehouseInfoVO> {
  return request({
    url: `/biz/store/warehouse/info/${id}`,
    method: 'get'
  });
}

// 新增仓库信息
export function addWarehouseInfo(data: WarehouseInfoForm) {
  return request({
    url: '/biz/store/warehouse/info',
    method: 'post',
    data: data
  });
}

// 修改仓库信息
export function updateWarehouseInfo(data: WarehouseInfoForm) {
  return request({
    url: '/biz/store/warehouse/info',
    method: 'put',
    data: data
  });
}

// 删除仓库信息
export function delWarehouseInfo(ids: number | string | Array<number | string>) {
  return request({
    url: `/biz/store/warehouse/info/${ids}`,
    method: 'delete'
  });
}

// 获取下拉选项数据（模拟）
export function getWarehouseOptions() {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { value: '1', label: '一号仓库' },
          { value: '2', label: '二号仓库' },
          { value: '3', label: '三号仓库' }
        ]
      });
    }, 100);
  });
}
