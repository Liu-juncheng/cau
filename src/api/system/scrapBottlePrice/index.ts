import request from '@/utils/request';
import { ScrapBottlePriceQuery, ScrapBottlePriceVO, ScrapBottlePriceForm } from './types';
import { AxiosPromise } from 'axios';

// 查询废瓶回收价格列表
export function getScrapBottlePriceList(query: ScrapBottlePriceQuery): AxiosPromise<ScrapBottlePriceVO[]> {
  return request({
    url: '/biz/bottleRecyclePrice/list',
    method: 'get',
    params: query
  });
}

// 获取废瓶回收价格详细信息
export function getScrapBottlePrice(id: string | number) {
  return request({
    url: '/biz/bottleRecyclePrice/' + id,
    method: 'get'
  });
}

// 新增废瓶回收价格
export function addScrapBottlePrice(data: ScrapBottlePriceForm) {
  return request({
    url: '/biz/bottleRecyclePrice',
    method: 'post',
    data: data
  });
}

// 修改废瓶回收价格
export function updateScrapBottlePrice(data: ScrapBottlePriceForm) {
  return request({
    url: '/biz/bottleRecyclePrice',
    method: 'put',
    data: data
  });
}

// 删除废瓶回收价格
export function delScrapBottlePrice(ids: number | string | Array<number | string>) {
  return request({
    url: '/biz/bottleRecyclePrice/' + ids,
    method: 'delete'
  });
}
