import request from '@/utils/request';
import { SysGroupVO, DeviceQuery, SysDeviceVO } from './types';
import { AxiosPromise } from 'axios';

// 模拟延迟
const mockDelay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 获取总数
export async function securityCameraGetCameraOnlineRate(query?: any) {
  await mockDelay(300);
  return {
    code: 200,
    msg: '操作成功',
    data: {
      total: 12,
      online: 10,
      offline: 2
    }
  };
}

// 送气工监控/GPS设备列表
export async function workerMonitorDevices(query?: any) {
  return request({
    url: '/biz/courier/monitor/devices',
    method: 'get',
    params: query
  });
}

// 供应站监控设备
export async function stationMonitorDevices(query?: any) {
  await mockDelay(500);
  return request({
    url: '/biz/security/camera/list',
    method: 'get',
    params: query
  });
}

// // 供应站监控设备-获取地址
// export async function stationMonitorDevicesAddress(query: { id: string; type: string }) {
//   await mockDelay(500);
//   return request({
//     url: '/biz/security/camera/getVideoAddress',
//     method: 'get',
//     params: query
//   });
// }

// // 获取回放记录
// export async function securityCameraGetReplayList(query?: any) {
//   await mockDelay(400);
//   const records = [];
//   for (let i = 1; i <= 10; i++) {
//     records.push({
//       id: i,
//       fileName: `2023-12-17_10-00-${i < 10 ? '0' + i : i}.mp4`,
//       startTime: `2023-12-17 10:00:${i < 10 ? '0' + i : i}`,
//       endTime: `2023-12-17 11:00:${i < 10 ? '0' + i : i}`,
//       size: '500MB',
//       url: 'https://video1.gps51.com:82/live/14166002290_1_0_1078_video.flv'
//     });
//   }
//   return {
//     code: 200,
//     msg: '操作成功',
//     data: {
//       records: records,
//       total: 10
//     }
//   };
// }
