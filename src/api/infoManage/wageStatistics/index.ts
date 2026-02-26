import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import {
  BizCommissionReportQuery,
  BizCommissionReportForm,
  BizCommissionReportUpdateForm,
  BizCommissionReportVo,
  RBizCommissionReportVo,
  TableDataInfoBizCommissionReportVo,
  BizCommissionReportItemQuery,
  TableDataInfoBizCommissionReportItemVo,
  BizCommissionDeductionQuery,
  TableDataInfoBizCommissionDeductionVo,
  BizCommissionDeductionForm
} from './types';

/**
 * 查询工资统计报表分页列表
 */
export const getCommissionReportList = (query: BizCommissionReportQuery): AxiosPromise<TableDataInfoBizCommissionReportVo> => {
  return request({
    url: '/biz/commissionReport/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询工资统计报表详情
 */
export const getCommissionReportDetail = (id: string | number): AxiosPromise<RBizCommissionReportVo> => {
  return request({
    url: `/biz/commissionReport/${id}`,
    method: 'get'
  });
};

/**
 * 新增工资统计报表
 */
export const addCommissionReport = (data: BizCommissionReportForm): AxiosPromise<RBizCommissionReportVo> => {
  return request({
    url: '/biz/commissionReport',
    method: 'post',
    data
  });
};

/**
 * 编辑工资统计报表并重算
 */
export const editCommissionReport = (data: BizCommissionReportUpdateForm): AxiosPromise<RBizCommissionReportVo> => {
  return request({
    url: '/biz/commissionReport',
    method: 'put',
    data
  });
};

/**
 * 删除工资统计报表
 */
export const deleteCommissionReport = (id: string | number | string[]): AxiosPromise<void> => {
  return request({
    url: `/biz/commissionReport/${id}`,
    method: 'delete'
  });
};

/**
 * 查询报表明细分页列表
 */
export const getCommissionReportItemList = (query: BizCommissionReportItemQuery): AxiosPromise<TableDataInfoBizCommissionReportItemVo> => {
  return request({
    url: '/biz/commissionReport/item/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询扣款列表
 */
export const getCommissionDeductionList = (query: BizCommissionDeductionQuery): AxiosPromise<TableDataInfoBizCommissionDeductionVo> => {
  return request({
    url: '/biz/commissionDeduction/list',
    method: 'get',
    params: query
  });
};

/**
 * 新增扣款
 */
export const addCommissionDeduction = (data: BizCommissionDeductionForm): AxiosPromise<any> => {
  return request({
    url: '/biz/commissionDeduction',
    method: 'post',
    data
  });
};

/**
 * 删除扣款
 */
export const deleteCommissionDeduction = (ids: string | number | string[]): AxiosPromise<void> => {
  return request({
    url: `/biz/commissionDeduction/${ids}`,
    method: 'delete'
  });
};
