export interface OrderQuery extends PageQuery {
  userId?: string; // 下单人id
  shopId?: number; // 所属公司/门店
  courierId?: number; // 送气工
  orderSource?: number; // 下单方式
  status?: number; // 订单状态
  accessoriesFlag?: boolean; // 配件标识
  cancelAuditStatus?: string; // 取消订单审核状态
  code?: string; // 订单编号
}

export interface BizMallFeedbackVo {
  content?: string; // 评价
  createTime?: string; // 创建时间
  id?: number; // ID
  orderId?: number; // 订单ID
  score?: number; // 评分
  userId?: number; // 用户ID
  userName?: string; // 用户姓名
}

export interface BizMallOrderSlaveVo {
  amount?: number; // 金额
  commodityId?: number; // 库存商品Id
  commoditySpecId?: number; // 商品规格Id
  id?: number; // Id
  inSerialNumber?: string; // 回收空瓶钢瓶号
  introduction?: string; // 商品介绍
  orderId?: number; // 订单主表Id
  outSerialNumber?: string; // 送出满瓶编号（钢瓶号）
  price?: number; // 单价
  quantity?: number; // 订单数量
  skuId?: number; // 规格Id
  skuImage?: string; // sku image
  skuName?: string; // 规格名称
  skuOriginType?: number; // 产地分类 1-国产;2-进口
  spuCode?: string; // 商品编号
  spuId?: number; // 商城商品Id
  spuImage?: string; // 商品图片
  spuName?: string; // 商品名称
  supplierId?: number; // 供应商Id
  supplierName?: string; // 供应商
}

export interface MallOrderWelfareVo {
  id?: number; // ID
  orderId?: number; // 订单Id
  replaceHose?: boolean; // 免费更换胶管
  replaceValve?: boolean; // 免费更换减压阀
}

export interface BizWorkOrderVo {
  assignTime?: string; // 指派时间
  bizId?: number; // 关联业务ID
  completeTime?: string; // 完成时间
  createTime?: string; // 创建时间
  customerName?: string; // 客户姓名
  customerPhone?: string; // 客户电话
  handlerId?: number; // 处理人员ID
  handlerName?: string; // 处理人员名称
  id?: number; // 主键
  orderNo?: string; // 工单编号
  orderType?: string; // 工单类型
  remark?: string; // 备注
  shopId?: number; // 所属供应站ID
  startTime?: string; // 受理时间
  status?: number; // 状态(0待指派 1待处理 2已完成 3已废弃)
  unitCode?: string; // 单位代码
  unitName?: string; // 单位名称
}

export interface OrderVO extends BaseEntity {
  id?: number; // 主键ID
  accessoriesFlag?: boolean; // 配件标识
  address?: string; // 收件详细地址
  amount?: number; // 金额
  autoDispatch?: boolean; // 自动派单状态
  cancelAuditStatus?: string; // 取消审核状态
  cancelReason?: string; // 订单取消原因
  cancelTime?: string; // 取消订单时间
  cancelUserId?: number; // 取消订单用户Id
  cancelUserName?: string; // 取消订单用户名称
  cityCode?: string; // 市(area_code)
  cityName?: string; // 市(area_name)
  code?: string; // 订单号
  completedDistance?: number; // 送货完成距离
  completedLatitude?: number; // 送货完成纬度
  completedLongitude?: number; // 送货完成经度
  completedTime?: string; // 完成时间
  contact?: string; // 收件联系人
  courierId?: number; // 配送员Id
  courierName?: string; // 配送员姓名
  courierPhone?: string; // 配送员联系电话
  courierSign?: string; // 配送员签字
  currKeepNum?: number; // 留存瓶数量
  currLeaseNum?: number; // 租赁瓶数量
  customerAddressCode?: string; // 开户编号
  customerAddressId?: number; // 开户地址Id
  deliveryMethod?: string; // 提货方式
  districtCode?: string; // 区县(area_code)
  districtName?: string; // 区县(area_name)
  emptyBottleCodes?: string; // 空瓶二维码
  expectedArrivalEndTime?: string; // 预计送达结束时间
  expectedArrivalStartTime?: string; // 预计送达开始时间
  feedback?: BizMallFeedbackVo; // 订单评价
  fullBottleCodes?: string; // 满瓶二维码
  gasAccountRemark?: string; // 用户开户备注
  identityNumber?: string; // 证件号
  invoiceStatus?: boolean; // 开票状态
  latitude?: number; // 纬度
  longitude?: number; // 经度
  orderSource?: number; // 订单来源 1-电脑;2-手机；3-微信；4-自助柜；5-自助下单；6-二维码下单；7-微信小程序
  orderTime?: string; // 下单日期
  paymentAmount?: number; // 支付金额
  paymentCode?: string; // 支付平台单号
  paymentStatus?: boolean; // 支付状态
  paymentTime?: string; // 支付时间
  paymentType?: number; // 支付方式：1-微信;2-支付宝
  phone?: string; // 联系电话-手机号
  quantity?: number; // 订单数量
  remark?: string; // 备注
  shopId?: number; // 门店Id
  shopName?: string; // 门店名称
  slaves?: BizMallOrderSlaveVo[]; // 订单商品信息
  status?: number; // 订单状态：1-下单;2-派单;3-已完成;4-已取消
  streetCode?: string; // 街道(area_code)
  streetName?: string; // 街道(area_name)
  tel?: string; // 联系电话-座机
  usageType?: number; // 使用类型
  usageTypeName?: string; // 使用类型名称
  userId?: number; // 下单人Id
  userSign?: string; // 用户签字
  villageCode?: string; // 社区/村(village_code)
  villageName?: string; // 社区/村名称
  welfare?: MallOrderWelfareVo; // 订单政府福利
  workOrder?: BizWorkOrderVo; // 订单对应工单（配件订单）
}

export interface OrderForm {
  id?: number;
  code?: string; // 订单号
  contact?: string; // 收件联系人
  phone?: string; // 联系电话-手机号
  address?: string; // 收件详细地址
  identityNumber?: string; // 证件号
  usageType?: number; // 使用类型
  courierId?: number; // 配送员Id
  courierName?: string; // 配送员姓名
  autoDispatch?: boolean; // 自动派单状态
  remark?: string; // 备注
  orderTime?: string; // 下单日期
  orderSource?: number; // 订单来源
  deliveryMethod?: string; // 提货方式
  paymentStatus?: boolean; // 支付状态
  status?: number; // 订单状态
  cancelAuditStatus?: string; // 取消审核状态
  shopId?: number; // 门店Id
  shopName?: string; // 门店名称
}
