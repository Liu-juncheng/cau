import request from '@/utils/request';
import { questionQuery, BizSafeQuestionVo, BizSafeQuestionForm } from './types';
import { AxiosPromise } from 'axios';

// 查询安全问答列表
export function getQuestionList(query: questionQuery): AxiosPromise<BizSafeQuestionVo[]> {
  return request({
    url: '/biz/safe/question/list',
    method: 'get',
    params: query
  });
}

// 获取安全问答详细信息
export function getQuestionDetail(id: number) {
  return request({
    url: `/biz/safe/question/${id}`,
    method: 'get'
  });
}

// 新增安全问答
export function addQuestion(data: BizSafeQuestionForm) {
  return request({
    url: '/biz/safe/question',
    method: 'post',
    data: data
  });
}

// 修改安全问答
export function updateQuestion(data: BizSafeQuestionForm) {
  return request({
    url: '/biz/safe/question',
    method: 'put',
    data: data
  });
}

// 删除安全问答
export function delQuestion(ids: number[]) {
  return request({
    url: `/biz/safe/question/${ids}`,
    method: 'delete'
  });
}

// 更新安全问答状态
export function updateQuestionStatus(id: number, status: number) {
  return request({
    url: `/biz/safe/question/${id}/status/${status}`,
    method: 'put'
  });
}
