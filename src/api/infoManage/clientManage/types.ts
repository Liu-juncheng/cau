/**
 * 气瓶保证金单
 */
export interface BizBottleDepositOrderVO {
  /**
   * YSP118保证金金额
   */
  amountYsp118?: string;

  /**
   * YSP35.5保证金金额
   */
  amountYsp355?: string;

  /**
   * 租赁客户ID
   */
  customerId?: string;

  /**
   * 租赁燃气账户ID
   */
  gasAccountId?: string;

  /**
   * 主键
   */
  id?: string;

  /**
   * 付款人姓名
   */
  payerName?: string;

  /**
   * 支付二维码地址
   */
  payQrCodeUrl?: string;

  /**
   * 支付状态
   */
  payStatus?: number;

  /**
   * YSP118租用数量
   */
  qtyYsp118?: number;

  /**
   * YSP35.5租用数量
   */
  qtyYsp355?: number;

  /**
   * 备注
   */
  remark?: string;

  /**
   * 保证金单签字文件
   */
  signFileUrl?: string;

  /**
   * 保证金单状态
   */
  status?: number;

  /**
   * 保证金合计金额
   */
  totalAmount?: number;

  /**
   * 租用总数量
   */
  totalQty?: number;

  /**
   * 有效期结束时间
   */
  validityEndTime?: string;

  /**
   * 有效期开始时间
   */
  validityStartTime?: string;

  /**
   * 门店id
   */
  shopId?: number;
}
