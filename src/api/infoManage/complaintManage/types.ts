/**
 * 投诉信息查询对象
 */
export interface complaintQuery extends PageQuery {
  customerName?: string; // 客户姓名
  customerPhone?: string; // 客户电话
  complaintType?: string; // 投诉类型
  replied?: boolean | string; // 回复状态（0未回复 1已回复）
  replyStatus?: string | number; // 回复状态（0未回复 1已回复）
}

/**
 * 投诉信息视图对象
 */
export interface complaintVO extends BaseEntity {
  id?: number;
  /** 投诉类型 */
  complaintType?: string;
  /** 投诉类型标签 */
  complaintTypeLabel?: string;
  /** 投诉内容 */
  content?: string;
  /** 送气工信息 */
  courierId?: number;
  courierName?: string;
  courierPhone?: string;
  /** 投诉时间 */
  createTime?: string;
  customerIdCard?: string;
  customerName?: string;
  customerPhone?: string;
  orderCode?: string;
  /** 投诉订单信息 */
  orderId?: number;
  remark?: string;
  /** 回复信息 */
  replied?: boolean;
  replyContent?: string;
  replyTime?: string;
  replyUserId?: number;
  replyUserName?: string;
  /** 门店信息 */
  shopId?: number;
  shopName?: string;
  /** 投诉人信息 */
  userId?: number;
  [property: string]: any;
}

/**
 * 投诉信息表单对象
 */
export interface complaintForm {
  id?: number;
  /** 投诉类型 */
  complaintType?: string;
  /** 投诉内容 */
  content?: string;
  /** 送气工信息 */
  courierId?: number;
  courierName?: string;
  courierPhone?: string;
  /** 投诉时间 */
  createTime?: string;
  customerIdCard?: string;
  customerName?: string;
  customerPhone?: string;
  orderCode?: string;
  orderId?: number;
  remark?: string;
  /** 回复信息 */
  replied?: boolean;
  replyContent?: string;
  replyTime?: string;
  replyUserId?: number;
  replyUserName?: string;
  shopId?: number;
  shopName?: string;
  userId?: number;
  [property: string]: any;
}
