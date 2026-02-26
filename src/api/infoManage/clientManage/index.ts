// src/api/customer/index.ts
import request from '@/utils/request';
import { CustomerQuery, CustomerVO, CustomerForm, BizBottleDepositOrderVO } from './types';
import { AxiosPromise } from 'axios';

// 查询客户列表
export function getCustomer(query: CustomerQuery): AxiosPromise<CustomerVO[]> {
  return request({
    url: '/biz/customer/list',
    method: 'get',
    params: query
  });
}

// 获取客户详细信息
export function customerDetail(id: string | number): AxiosPromise<CustomerVO> {
  return request({
    url: '/biz/customer/' + id,
    method: 'get'
  });
}

// 新增客户
export function customerAdd(data: CustomerForm) {
  return request({
    url: '/biz/customer',
    method: 'post',
    data: data
  });
}

// 修改客户
export function customerUpdate(data: CustomerForm) {
  return request({
    url: '/biz/customer',
    method: 'put',
    data: data
  });
}

// 删除客户
export function customerDelete(id: number | string | Array<number | string>) {
  return request({
    url: '/biz/customer/' + id,
    method: 'delete'
  });
}

// 分页查询燃气账户
export function getAccount(query: CustomerQuery): AxiosPromise<CustomerVO[]> {
  return request({
    url: '/biz/gas/account/list',
    method: 'get',
    params: query
  });
}

// 分页气瓶保证金单
export function getDeposit(query: CustomerQuery): AxiosPromise<BizBottleDepositOrderVO[]> {
  return request({
    url: '/biz/bottle/deposit/list',
    method: 'get',
    params: query
  });
}

// 发起退瓶工单
export function bottleReturn(data: { gasAccountId: string; depositOrderId: string }) {
  return request({
    url: '/wechat/bottleReturn/apply',
    method: 'post',
    data: data
  });
}

/**
 * 查询客户印章
 */
export const getSeal = (params: { idCardNo: string }): AxiosPromise<any> => {
  return request({
    url: '/biz/asign/seal/list',
    method: 'get',
    params
  });
};

/**
 * 查询客户的合同信息
 */
export const getContracts = (contractNo: string): AxiosPromise<any> => {
  return request({
    url: `/biz/asign/contracts/${contractNo}/download`,
    method: 'get'
  });
};
