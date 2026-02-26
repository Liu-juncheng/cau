import request from '@/utils/request';
import { invoiceQuery, invoiceVO, invoiceForm } from './types';
import { AxiosPromise } from 'axios';

// 查询发票列表
export function getInvoiceList(query: invoiceQuery): AxiosPromise<any> {
  return request({
    url: '/biz/invoiceManage',
    method: 'get',
    params: query
  });
}

// 获取发票详细信息
export function getInvoiceDetail(id: string | number): AxiosPromise<any> {
  return request({
    url: '/biz/invoiceManage/' + id,
    method: 'get'
  });
}

// 新增发票
export function addInvoice(data: invoiceForm) {
  return request({
    url: '/biz/invoiceManage',
    method: 'post',
    data: data
  });
}

// 修改发票 (开票完成)
export function updateInvoice(data: invoiceForm) {
  return request({
    url: '/biz/invoiceManage',
    method: 'put',
    data: data
  });
}

// 删除发票
export function delInvoice(id: number | string | Array<number | string>) {
  return request({
    url: '/biz/invoiceManage/' + id,
    method: 'delete'
  });
}
