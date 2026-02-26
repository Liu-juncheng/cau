import request from '@/utils/request';
import { AccountInitialReviewQuery, AccountInitialReviewVO, AccountInitialReviewForm } from './types';
import { AxiosPromise } from 'axios';

// 查询开户初审列表
export function getAccountInitialReviewList(query: AccountInitialReviewQuery): AxiosPromise<AccountInitialReviewVO[]> {
  return request({
    url: '/biz/gas/account/precheck/list',
    method: 'get',
    params: query
  });
}

// 获取开户初审详细信息
export function accountInitialReviewDetail(id: string | number) {
  return request({
    url: `/biz/gas/account/precheck/${id}`,
    method: 'get'
  });
}

// 新增开户初审
export function accountInitialReviewAdd(data: AccountInitialReviewForm) {
  return request({
    url: '/biz/gas/account/precheck',
    method: 'post',
    data: data
  });
}

// 修改开户初审
export function accountInitialReviewUpdate(data: AccountInitialReviewForm) {
  return request({
    url: '/biz/gas/account/precheck',
    method: 'put',
    data: data
  });
}

// 删除开户初审
export function accountInitialReviewDelete(ids: number | string | Array<number | string>) {
  return request({
    url: `/biz/gas/account/precheck/${ids}`,
    method: 'delete'
  });
}

