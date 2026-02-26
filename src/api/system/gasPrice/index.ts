import request from '@/utils/request';
import { GasPriceQuery, GasPriceVO, GasPriceForm } from './types';
import { AxiosPromise } from 'axios';

// 查询气价列表
export function getGasPriceList(query: GasPriceQuery): AxiosPromise<GasPriceVO[]> {
  return request({
    url: '/biz/gasPrice/list',
    method: 'get',
    params: query
  });
}

// 获取气价详细信息
export function getGasPrice(id: string | number) {
  return request({
    url: '/biz/gasPrice/' + id,
    method: 'get'
  });
}

// 新增气价
export function addGasPrice(data: GasPriceForm) {
  return request({
    url: '/biz/gasPrice',
    method: 'post',
    data: data
  });
}

// 修改气价
export function updateGasPrice(data: GasPriceForm) {
  return request({
    url: '/biz/gasPrice',
    method: 'put',
    data: data
  });
}

// 删除气价
export function delGasPrice(id: number | string | Array<number | string>) {
  return request({
    url: '/biz/gasPrice/' + id,
    method: 'delete'
  });
}
