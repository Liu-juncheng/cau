import request from '@/utils/request';
import { goodsQuery, goodsVO, goodsForm, BizMallSkuVo } from './types';
import { AxiosPromise } from 'axios';

// 查询商品列表
export function getGoodsList(query: goodsQuery): AxiosPromise<goodsVO[]> {
  return request({
    url: '/mall/sku/',
    method: 'get',
    params: query
  });
}

// 获取商品详细信息
export function getGoodsDetail(id: string | number) {
  return request({
    url: '/mall/sku/' + id,
    method: 'get'
  });
}

// 新增商品
export function addGoods(data: goodsForm) {
  return request({
    url: '/mall/sku/',
    method: 'post',
    data: data
  });
}

// 修改商品信息
export function updateGoods(spuId: string | number, data: goodsForm) {
  return request({
    url: `/mall/sku/${spuId}`,
    method: 'put',
    data
  });
}

// 删除商品
export function deleteGoods(id: number | string | Array<number | string>) {
  return request({
    url: `/mall/sku/${id}`,
    method: 'delete'
  });
}

// 批量删除商品
export function deleteBatchGoods(ids: string[]) {
  return request({
    url: '/mall/sku/batch',
    method: 'delete',
    data: {
      ids
    }
  });
}

// 修改商品Sku列表-单个
export function updateSkuItem(spuId: string | number, data: BizMallSkuVo) {
  return request({
    url: `/mall/sku/${spuId}`,
    method: 'put',
    data
  });
}

// 删除商品Sku列表-单个
export function deleteSkuItem(spuId: string | number, skuId: string | number) {
  return request({
    url: `/mall/sku/${spuId}/${skuId}`,
    method: 'delete'
  });
}

// 查询产品列表
export function getProductList(query: any): AxiosPromise<any> {
  return request({
    url: '/biz/erp/commodity',
    method: 'get',
    params: query
  });
}

// 批量更新商品销售状态
export function updateSalesStatus(data: { ids: string[]; salesStatus: boolean }) {
  return request({
    url: `/mall/sku/salesStatus`,
    method: 'put',
    data
  });
}

// 查询产品规格列表
export function getProductSpecList(commodityId: string): AxiosPromise<any> {
  return request({
    url: `/mall/sku/spec/${commodityId}`,
    method: 'get'
  });
}
