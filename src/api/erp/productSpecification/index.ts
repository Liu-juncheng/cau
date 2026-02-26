import request from '@/utils/request';
import { ProductSpecificationQuery, ProductSpecificationVO, ProductSpecificationForm } from './types';
import { AxiosPromise } from 'axios';

// 查询产品规格列表
export function listProductSpecification(query: ProductSpecificationQuery): AxiosPromise<ProductSpecificationVO[]> {
  return request({
    url: '/erp/product/specification/list',
    method: 'get',
    params: query
  });
}

// 获取产品规格详细信息
export function getProductSpecification(id: string | number): AxiosPromise<ProductSpecificationVO> {
  return request({
    url: `/biz/erp/commodity/spec/detail/${id}`,
    method: 'get'
  });
}

// 新增产品规格
export function addProductSpecification(data: ProductSpecificationForm) {
  return request({
    url: '/biz/erp/commodity/spec',
    method: 'post',
    data: data
  });
}

// 修改产品规格
export function updateProductSpecification(data: ProductSpecificationForm) {
  return request({
    url: '/biz/erp/commodity/spec',
    method: 'put',
    data: data
  });
}

// 删除产品规格
export function delProductSpecification(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/commodity/spec/${id}`,
    method: 'delete'
  });
}
