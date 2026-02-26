import request from '@/utils/request';
import { WarehouseStoreQuery, BizWarehouseStoreVo, CategoryOption } from './types';
import { AxiosPromise } from 'axios';

/**
 * 查询仓库库存列表
 * @param query 查询参数
 * @returns 仓库库存列表
 */
export function getWarehouseStoreList(query: WarehouseStoreQuery): AxiosPromise<{ rows: BizWarehouseStoreVo[]; total: number }> {
  return request({
    url: '/biz/warehouse/store/list',
    method: 'get',
    params: query
  });
}

/**
 * 获取类别下拉选项
 * @returns 类别选项列表
 */
export function getCategoryOptions(): AxiosPromise<CategoryOption[]> {
  return request({
    url: '/biz/erp/commodity/category',
    method: 'get'
  });
}

