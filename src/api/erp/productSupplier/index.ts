import request from '@/utils/request';
import { ProductSupplierQuery, ProductSupplierVO, ProductSupplierForm } from './types';
import { AxiosPromise } from 'axios';

// 查询商品供应商列表
export function getProductSupplierList(query?: ProductSupplierQuery): AxiosPromise<ProductSupplierVO[]> {
  return request({
    url: '/biz/erp/supplier',
    method: 'get',
    params: query
  });
}

// 获取商品供应商详细信息
export function getProductSupplierDetail(id: string | number) {
  return request({
    url: `/biz/erp/supplier/${id}`,
    method: 'get'
  });
}

// 新增商品供应商
export function addProductSupplier(data: ProductSupplierForm) {
  return request({
    url: '/biz/erp/supplier',
    method: 'post',
    data: data
  });
}

// 修改商品供应商
export function updateProductSupplier(data: ProductSupplierForm) {
  return request({
    url: '/biz/erp/supplier',
    method: 'put',
    data: data
  });
}

// 删除商品供应商
export function deleteProductSupplier(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/supplier/${id}`,
    method: 'delete'
  });
}
