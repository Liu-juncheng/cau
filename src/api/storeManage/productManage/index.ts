import request from '@/utils/request';
import { ProductQuery, ProductVO, ProductForm } from './types';
import { AxiosPromise } from 'axios';

// 查询产品列表
// 旧接口 有点问题 用新接口替代  不显示规格
// export function getProductList(query: ProductQuery): AxiosPromise<ProductVO[]> {
//   return request({
//     url: '/biz/erp/commodity/spec/page',
//     method: 'get',
//     params: query
//   });
// }
export function getProductList(query: ProductQuery): AxiosPromise<ProductVO[]> {
  return request({
    url: '/biz/erp/commodity',
    method: 'get',
    params: query
  });
}
export function getProductListSpec(query: ProductQuery): AxiosPromise<ProductVO[]> {
  return request({
    url: '/biz/erp/commodity/spec/page',
    method: 'get',
    params: query
  });
}
// 查询对应的规格列表
export function getProductDetailSpec(query) {
  return request({
    url: '/biz/erp/commodity',
    method: 'get',
    params: query
  });
}

// 获取产品详细信息
export function getProductDetail(id: string | number) {
  return request({
    url: `/biz/erp/commodity/${id}`,
    method: 'get'
  });
}

// 新增产品
export function addProduct(data: ProductForm) {
  return request({
    url: '/biz/erp/commodity',
    method: 'post',
    data: data
  });
}

// 修改产品
export function updateProduct(data: ProductForm) {
  return request({
    url: '/biz/erp/commodity',
    method: 'put',
    data: data
  });
}

// 删除产品
export function delProduct(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/commodity/${id}`,
    method: 'delete'
  });
}
