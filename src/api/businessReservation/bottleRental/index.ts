import request from '@/utils/request';
import { BottleRentalQuery, BottleRentalVO, BottleRentalForm } from './types';
import { AxiosPromise } from 'axios';

// 查询钢瓶租赁列表
export function getBottleRentalList(query: BottleRentalQuery): AxiosPromise<BottleRentalVO[]> {
  return request({
    url: '/biz/bottle/rental/list',
    method: 'get',
    params: query
  });
}

// 获取钢瓶租赁详细信息
export function getBottleRental(id: string | number) {
  return request({
    url: `/biz/bottle/rental/${id}`,
    method: 'get'
  });
}

// 新增钢瓶租赁
export function addBottleRental(data: BottleRentalForm) {
  return request({
    url: '/biz/gas/bottle/rental',
    method: 'post',
    data: data
  });
}

// 修改钢瓶租赁
export function updateBottleRental(data: BottleRentalForm) {
  return request({
    url: '/biz/gas/bottle/rental',
    method: 'put',
    data: data
  });
}

// 删除钢瓶租赁
export function delBottleRental(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/gas/bottle/rental/${id}`,
    method: 'delete'
  });
}