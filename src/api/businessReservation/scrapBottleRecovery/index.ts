import request from '@/utils/request';
import { ScrapBottleRecoveryQuery, ScrapBottleRecoveryVO, ScrapBottleRecoveryForm } from './types';
import { AxiosPromise } from 'axios';

// 查询废瓶回收列表
export function getScrapBottleRecoveryList(query: ScrapBottleRecoveryQuery): AxiosPromise<ScrapBottleRecoveryVO[]> {
  return request({
    url: '/biz/bottleRecycle/list',
    method: 'get',
    params: query
  });
}

// 获取废瓶回收详细信息
export function getScrapBottleRecovery(id: string | number) {
  return request({
    url: `/biz/bottleRecycle/${id}`,
    method: 'get'
  });
}

// 新增废瓶回收
export function addScrapBottleRecovery(data: ScrapBottleRecoveryForm) {
  return request({
    url: '/scrapBottleRecovery',
    method: 'post',
    data: data
  });
}

// 修改废瓶回收
export function updateScrapBottleRecovery(data: ScrapBottleRecoveryForm) {
  return request({
    url: '/scrapBottleRecovery',
    method: 'put',
    data: data
  });
}

// 删除废瓶回收
export function delScrapBottleRecovery(id: number | string | Array<number | string>) {
  return request({
    url: '/scrapBottleRecovery/' + id,
    method: 'delete'
  });
}

// 获取审核状态选项
export function getReviewStatusOptions() {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { value: '0', label: '待处理' },
          { value: '1', label: '处理中' },
          { value: '2', label: '已完成' }
        ]
      });
    }, 100);
  });
}
