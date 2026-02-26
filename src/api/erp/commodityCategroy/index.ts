import request from '@/utils/request';
import { CommodityCategoryQuery, CommodityCategoryForm, CommodityCategoryVO } from './types';
import { AxiosPromise } from 'axios';

// 分类列表
export function getCategory(query: CommodityCategoryQuery) {
  return request({
    url: '/biz/erp/commodity/category',
    method: 'get',
    params: query
  });
}

// 新增分类
export function addCategory(data: CommodityCategoryForm) {
  return request({
    url: '/biz/erp/commodity/category',
    method: 'post',
    data
  });
}

// 更新分类
export function updateCategory(data: CommodityCategoryForm) {
  return request({
    url: '/biz/erp/commodity/category',
    method: 'put',
    data
  });
}

// 删除分类
export function deleteCategory(ids: string | number | Array<string | number>) {
  return request({
    url: `/biz/erp/commodity/category/${ids}`,
    method: 'delete'
  });
}

// 分类树
export function categoryTree() {
  return request({
    url: '/biz/erp/commodity/category/treeNodes',
    method: 'get'
  });
}
