import request from '@/utils/request';
import { AccountRecheckQuery, AccountRecheckVO, AccountRecheckForm } from './types';
import { AxiosPromise } from 'axios';

// 查询开户复审列表
export function getAccountRecheck(query: AccountRecheckQuery): AxiosPromise<AccountRecheckVO[]> {
  return request({
    url: '/biz/gas/account/recheck/list',
    method: 'get',
    params: query
  });
}

// 获取开户复审详细信息
export function accountRecheckDetail(id: string | number) {
  return request({
    url: `/biz/gas/account/recheck/${id}`,
    method: 'get'
  });
}

// 新增开户复审
export function accountRecheckAdd(data: AccountRecheckForm) {
  return request({
    url: '/biz/gas/account/recheck',
    method: 'post',
    data: data
  });
}

// 修改开户复审
export function accountRecheckUpdate(data: AccountRecheckForm) {
  return request({
    url: '/biz/gas/account/recheck',
    method: 'put',
    data: data
  });
}

// 删除开户复审
export function accountRecheckDelete(ids: number | string | Array<number | string>) {
  return request({
    url: `/biz/gas/account/recheck/${ids}`,
    method: 'delete'
  });
}

// 审核开户复审
export function auditAccountInitialReview(data: { id: string | number; status: string; remark?: string }) {
  return request({
    url: '/accountInitialReview/audit',
    method: 'post',
    data: data
  });
}
