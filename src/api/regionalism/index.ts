import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { geogOV, geogForm, regionQuery, regionForm, regionVO, RegionAllocationQuery, RegionAllocationForm } from './types';

/**
 *  @description 批量ID查询位置
 * @param ids  位置Id
 */
export const getCountryBatchList = (ids: Array<number | string>): AxiosPromise<geogOV[]> => {
  return request({
    url: `/setting/geo/byIds?ids=${ids.join(',')}`,
    method: 'get'
  });
};

/**
 *  @description 单个查询国家省市列表
 * @param parentId  0 国家顶层  国家id =>全部省  省id=> 全部市
 */
export const getCountryList = (parentId: number | string): AxiosPromise<geogOV[]> => {
  return request({
    url: `/setting/geo/children/${parentId}`,
    method: 'get'
  });
};

/**
 * @description 新增国家
 * @param code 国家编码
 * @param name 国家名称
 */
export const addCountry = (params: geogForm) => {
  return request({
    url: '/setting/geo/country',
    method: 'post',
    params
  });
};

/**
 *  @description 新增省/洲
 * @param countryId 国家id
 * @param code  省编码
 * @param name  省名称
 */
export const addProvince = (params: geogForm) => {
  return request({
    url: '/setting/geo/state',
    method: 'post',
    params,
    headers: { repeatSubmit: false }
  });
};

/**
 *  @description 新增城市
 * @param stateId 省份/洲id
 * @param code  省编码
 * @param name  省名称
 */
export const addCity = (params: geogForm) => {
  return request({
    url: '/setting/geo/city',
    method: 'post',
    params,
    headers: { repeatSubmit: false }
  });
};

/**
 * 分页查询区域列表
 */
export const getRegionList = (params?: regionQuery): AxiosPromise<regionVO[]> => {
  return request({
    url: '/setting/region/list',
    method: 'get',
    params
  });
};

/**
 * 查询区域详情
 */
export const getRegionDetail = (id: string) => {
  return request({
    url: `/setting/region/${id}`,
    method: 'get'
  });
};

/**
 * 新增区域
 */
export const addRegion = (data: regionForm) => {
  return request({
    url: '/setting/region',
    method: 'post',
    data
  });
};

/**
 * 修改区域
 */
export const updateRegion = (data: regionForm) => {
  return request({
    url: '/setting/region',
    method: 'put',
    data
  });
};

/**
 * 删除区域
 */
export const deleteRegion = (regionId: string, locationId: string) => {
  return request({
    url: `/setting/region/${regionId}/location/${locationId}`,
    method: 'delete'
  });
};

/**
 * @description 离职交接(根据区域)-按用户
 */
export const transferAreaByUser = (params: any) => {
  return request({
    url: '/setting/region/transfer/by-user',
    method: 'post',
    params
  });
};

/**
 * 查询区域是否分配负责人的列表
 */
export const getRegionOnlyList = (params: RegionAllocationQuery): AxiosPromise<regionVO[]> => {
  return request({
    url: '/setting/region/list/only',
    method: 'get',
    params
  });
};

/**
 * @description 区域批量分配负责人
 */
export const regionBatchAdd = (data: RegionAllocationForm) => {
  return request({
    url: '/setting/region/leader/batch-add',
    method: 'post',
    data
  });
};
