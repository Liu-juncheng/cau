import request from '@/utils/request';
import { agreementQuery, agreementVO, agreementForm } from './types';
import { AxiosPromise } from 'axios';

// 查询协议文档列表
export function getAgreementList(query: agreementQuery): AxiosPromise<agreementVO[]> {
  return request({
    url: '/biz/agreement/list',
    method: 'get',
    params: query
  });
}

// 获取协议文档详细信息
export function getAgreementDetail(id: string | number) {
  return request({
    url: '/biz/agreement/' + id,
    method: 'get'
  });
}

// 新增协议文档
export function addAgreement(data: agreementForm) {
  return request({
    url: '/biz/agreement',
    method: 'post',
    data: data
  });
}

// 修改协议文档
export function updateAgreement(data: agreementForm) {
  return request({
    url: '/biz/agreement',
    method: 'put',
    data: data
  });
}

// 删除协议文档
export function delAgreement(id: number | string | Array<number | string>) {
  return request({
    url: '/biz/agreement/' + id,
    method: 'delete'
  });
}
