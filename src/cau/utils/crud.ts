import request from '@/utils/request';
import { AxiosPromise } from 'axios';

/**
 * 响应结果通用接口
 */
export interface CRUDResult<V> {
  rows?: V[];
  data?: V[] | V;
  total?: number;
  msg?: string;
  code?: number;
}

/**
 * CRUD 实例方法接口
 */
export interface CRUDInstance<Q = any, F = any, V = any> {
  key: string;
  url: string;
  query: (params?: Q) => AxiosPromise<CRUDResult<V>>;
  insert: (record: F) => AxiosPromise<any>;
  update: (record: F) => AxiosPromise<any>;
  save: (record: F) => AxiosPromise<any>;
  deletes: (ids: string | number | string[] | number[]) => AxiosPromise<any>;
  delete: (record: V) => AxiosPromise<any>;
  get: (id: string | number) => AxiosPromise<V>;
  post: (m: string, data?: any) => AxiosPromise<any>;
  getByUrl: (url: string, params?: any) => AxiosPromise<any>;
  postByUrl: (url: string, data?: any, options?: any) => AxiosPromise<any>;
}

/**
 * 类型注入注册表（由外部 types.ts 扩展）
 */
export interface CRUDRegistry {}

/**
 * 类型推导辅助工具
 */
type RegisteredQuery<K> = K extends keyof CRUDRegistry ? CRUDRegistry[K]['query'] : any;
type RegisteredForm<K> = K extends keyof CRUDRegistry ? CRUDRegistry[K]['form'] : any;
type RegisteredVO<K> = K extends keyof CRUDRegistry ? CRUDRegistry[K]['vo'] : any;

/**
 * 自定义动作路径配置
 */
export interface CRUDActions {
  query?: string;
  get?: string;
  insert?: string;
  update?: string;
  delete?: string;
  deletes?: string;
}

/**
 * CRUD 配置选项
 */
export interface CRUDOptions<K> {
  registryKey?: K; // 对应 CRUDRegistry 中的模块名
  crudKey?: string; // 主键字段名，默认为 'id'
  querySuffix?: string; // 查询接口后缀，默认为 '/list'
  actions?: CRUDActions; // 显式覆盖特定动作的 URL
}

/**
 * 通用 CRUD 接口封装
 * @param model 基础路径，如 '/biz/erp/category'
 * @param options 配置项或注册 Key
 * @param crudKey 快捷主键配置
 */
export function CRUD<K extends keyof CRUDRegistry | string = string, Q = RegisteredQuery<K>, F = RegisteredForm<K>, V = RegisteredVO<K>>(
  model: string,
  options?: K | CRUDOptions<K>,
  crudKey: string = 'id'
): CRUDInstance<Q, F, V> {
  const pre = model.endsWith('/') ? model.slice(0, -1) : model;

  // 标准化配置参数
  let config: CRUDOptions<K> = {};
  if (typeof options === 'string') {
    config = { registryKey: options, crudKey: crudKey };
  } else if (options) {
    config = options;
  }

  const key = config.crudKey || crudKey || 'id';
  const querySuffix = config.querySuffix !== undefined ? config.querySuffix : '/list';
  const customActions = config.actions || {};

  // 内部辅助函数：获取最终 URL
  // 如果 actions 中定义了路径则使用自定义路径，否则使用默认拼接路径
  const getUrl = (action: keyof CRUDActions, defaultUrl: string) => {
    return customActions[action] || defaultUrl;
  };

  return {
    key,
    url: pre,

    // 查询列表
    query: (params: Q) => {
      return request({
        url: getUrl('query', pre + querySuffix),
        method: 'get',
        params: params
      });
    },

    // 新增
    insert: (record: F) => {
      return request({
        url: getUrl('insert', pre),
        method: 'post',
        data: record
      });
    },

    // 修改
    update: (record: F) => {
      return request({
        url: getUrl('update', pre),
        method: 'put',
        data: record
      });
    },

    // 保存（根据主键判断新增或修改）
    save: (record: any) => {
      const isUpdate = !!record[key];
      return request({
        url: isUpdate ? getUrl('update', pre) : getUrl('insert', pre),
        method: isUpdate ? 'put' : 'post',
        data: record
      });
    },

    // 批量删除
    deletes: (ids: any) => {
      const idStr = Array.isArray(ids) ? ids.join(',') : ids;
      return request({
        url: getUrl('deletes', `${pre}/${idStr}`),
        method: 'delete'
      });
    },

    // 单个删除
    delete: (record: any) => {
      return request({
        url: getUrl('delete', `${pre}/${record[key]}`),
        method: 'delete'
      });
    },

    // 获取详情
    get: (id: any) => {
      return request({
        url: getUrl('get', `${pre}/${id}`),
        method: 'get'
      });
    },

    // 以下为透传工具方法
    post: (m: string, data: any) => {
      return request({
        url: `${pre}/${m}`,
        method: 'post',
        data: data
      });
    },
    getByUrl: (url: string, params?: any) => {
      return request({ url, method: 'get', params });
    },
    postByUrl: (url: string, data?: any) => {
      return request({ url, method: 'post', data });
    }
  };
}
