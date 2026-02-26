import request from '@/utils/request';
import { TransferRequest } from './types';

export function getTransferList(params: TransferRequest) {
  return request<TransferResponse>({
    url: '/biz/erp/transfer',
    method: 'get',
    params
  });
}
