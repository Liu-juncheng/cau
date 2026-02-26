import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { DeductTemplateVO, DeductTemplateQuery, DeductTemplateForm } from './types';

/** 模板分页列表 */
export const getDeductTemplateList = (query?: DeductTemplateQuery): AxiosPromise<any> => {
  return request({
    url: '/biz/commissionTemplate/list',
    method: 'get',
    params: query
  });
};

/** 查询提成模板详情 */
export function getDeductTemplateDetail(id: string | number): AxiosPromise<any> {
  return request({
    url: `/biz/commissionTemplate/${id}`,
    method: 'get'
  });
}

/** 新增提成模板 */
export function addDeductTemplate(data: DeductTemplateForm): AxiosPromise<void> {
  return request({
    url: '/biz/commissionTemplate',
    method: 'post',
    data
  });
}

/** 修改提成模板 */
export function updateDeductTemplate(data: DeductTemplateForm): AxiosPromise<void> {
  return request({
    url: '/biz/commissionTemplate',
    method: 'put',
    data
  });
}

/** 删除（支持多个 id 用逗号分隔） */
export const deleteDeductTemplate = (id: string | number | string[]) => {
  return request({
    url: `/biz/commissionTemplate/${id}`,
    method: 'delete'
  });
};
