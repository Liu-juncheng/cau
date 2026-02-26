// 安全问答查询参数类型
export interface questionQuery {
  pageNum: number;
  pageSize: number;
}

/**
 * 安全问答选项展示对象
 * BizSafeQuestionOptionVo
 */
export interface BizSafeQuestionOptionVo {
  /** 是否为正确答案 */
  correct?: boolean;
  /** 选项ID */
  id?: number;
  /** 选项内容 */
  optionText?: string;
  /** 所属题目ID */
  questionId?: number;
  /** 序号（1-N） */
  sortOrder?: number;
}

/**
 * 安全问答题目展示对象
 * BizSafeQuestionVo
 */
export interface BizSafeQuestionVo {
  /** 题目ID */
  id?: number;
  /** 配图地址 */
  imageUrl?: string;
  /** 选项列表 */
  options?: BizSafeQuestionOptionVo[];
  /** 发布时间 */
  publishTime?: string;
  /** 题型（1单选 2多选） */
  questionType?: number;
  /** 备注 */
  remark?: string;
  /** 启用状态 */
  status?: number;
  /** 题干 */
  title?: string;
}

// 安全问答表单类型
export interface BizSafeQuestionForm {
  id?: number;
  title?: string;
  imageUrl?: string;
  questionType?: number;
  status?: number;
  remark?: string;
  publishTime?: string;
  options?: BizSafeQuestionOptionVo[];
}
