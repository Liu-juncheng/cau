import request from '@/utils/request';
import { AxiosPromise } from 'axios';
import { OrderOverviewResultVo, ShopSummaryVo, GasCylinderSummaryVo, CourierRankingVo, OrderStatisticsQuery, CourierSummeryVo } from './types';

/**
 * 获取实时概览统计
 */
export function getOrderOverview(params: OrderStatisticsQuery): AxiosPromise<OrderOverviewResultVo> {
  return request({
    url: '/summary/order/overviewSummary',
    method: 'get',
    params
  });
}

/**
 * 获取店铺团队统计
 */
export function getShopTeamSummary(params: OrderStatisticsQuery): AxiosPromise<ShopSummaryVo> {
  return request({
    url: '/summary/order/shopTeamSummary',
    method: 'get',
    params
  });
}

/**
 * 获取气瓶统计
 */
export function getGasCylinderSummary(params: OrderStatisticsQuery): AxiosPromise<GasCylinderSummaryVo[]> {
  return request({
    url: '/summary/order/gasCylinderSummary',
    method: 'get',
    params
  });
}

/**
 * 获取配送员工单排名 (单量排名)
 */
export function getShopOrderRanking(params: OrderStatisticsQuery): AxiosPromise<CourierRankingVo[]> {
  return request({
    url: '/summary/order/shopOrderRanking',
    method: 'get',
    params
  });
}

/**
 * 获取送气工地图统计数据
 */
export function getCourierMapSummary(courierId: number | string): AxiosPromise<CourierSummeryVo> {
  return request({
    url: `/summary/courier/map/courierSummery/${courierId}`,
    method: 'get'
  });
}
