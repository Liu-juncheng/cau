export interface workOrderQuery extends PageQuery {
  orderNo?: string; // 工单编号
  customerName?: string; // 客户姓名
  customerPhone?: string; // 客户电话
  companyName?: string; // 单位名称
  shopId?: string; //所属供应站
  creditCode?: string; // 单位代码
  orderType?: string; // 工单类型
  status?: string; // 状态
  onlyWaitProcess?: boolean; // 仅查看待处理工单
  onlyWaitAssignShop?: boolean; // 仅查看待分配供应站工单
  handlerId?: number | string; // 处理人ID
}

export interface workOrderVO extends BaseEntity {
  id?: string | number;
  orderNo?: string; // 工单编号
  customerName?: string; // 姓名
  customerPhone?: string; // 手机号
  idCard?: string; // 身份证号
  companyName?: string; // 单位
  creditCode?: string; // 单位代码
  orderType?: string; // 工单类型
  status?: string; // 状态
  shopId?: string; //所属供应站
  handler?: string; // 处理人员
  createTime?: string; // 创建时间
  completeTime?: string; // 完成时间
  householderName?: string;
  contactMobile?: string;
  idCardNo?: string;
  cityName?: string;
  districtName?: string;
  streetName?: string;
  villageName?: string;
  houseNumber?: string;
  addressDetail?: string;
  remark?: string;
  workOrder?: {
    id: string | number;
  };
  bottleReturn?: {
    shopId?: string | number; //门店id
  };
}

// 废瓶回收/租赁/退瓶清单项
export interface BottleRecycleItem {
  id?: string; // 项目ID
  recordId?: string; // 关联记录ID
  name?: string; //产品名称
  cylinderNo?: string; // 气瓶编号
  cylinderSpec?: string; // 气瓶规格/型号
  manufactureMonth?: string; // 生产月份
  ownershipUnit?: string | null; // 所属单位，可为空
  recyclePrice?: string; // 回收价格
  num?: string | number; //数量
  sum?: number | string; //价格金额
  remark?: string | null; // 备注，可为空
}

// 废瓶回收清单项修改
export interface BottleRecycleItemForm {
  recordId: string;
  item: BottleRecycleItem[];
}

export interface workOrderForm {
  id?: string | number;
  orderType?: string; // 工单类型
  handlerId?: string; // 指派人员id
  workOrderId?: string; //指派工单id
  courierId?: string; //送气工id
  inspectorId?: string; //派送安检员Id
  orderNo?: string; // 工单编号
  householderName?: string; // 客户姓名
  contactMobile?: string; // 客户电话
  idCardNo?: string; // 身份证号
  legalPersonName: string; //法人姓名
  cityCode?: string; //城市编码
  cityName?: string; //城市名称
  districtCode?: string; //区县编码
  districtName?: string; //区县名称
  streetCode?: string; //街道编码
  streetName: string; //街道名称
  villageCode?: string; //村编码
  villageName?: string; //村名称
  areaPathIds?: string[]; //区域集合路径
  areaFullName?: string; //区域名称拼接
  addressDetail?: string; // 详细地址
  customerAddressId?: number; // 开户地址Id
  gasUsage?: string; //燃气用量Id
  gasUsageName?: string; //燃气用途名称
  companyName?: string; // 单位名称
  creditCode?: string; // 单位代码
  cutOffValvePhoto: string; //切断阀照片
  flameProtectionPhoto: string; //熄火保护装置照片
  floor?: string; //楼层
  status?: number; // 状态
  shopId?: string; //站点Id
  auditPass?: boolean; //审核结果
  auditRemark?: string; //审核意见
  items?: BottleRecycleItem[]; //废瓶回收/退瓶/租赁清单/配件等
  signFileUrl?: string; //钢瓶租赁保证金单文件
  handlerName?: string; // 处理人员
  customerSignFile?: string; //签字单据
  closeReceiptFile?: string; //退户申请工单的单据文件url
  recycleReceiptFile?: string; //废瓶回收的单据文件url
  returnReceiptFile?: string; //退瓶单据文件url
  reason?: string; //废弃工单原因
  longitude?: string; // 经度
  latitude?: string; // 纬度
  locations?: string; //经纬度拼接
  createTime?: string; // 创建时间
  completeTime?: string; // 完成时间
  workOrder?: object; // 工单信息
}
export interface AreaQuery {
  areaName?: string; // 行政区划名称
  areaCode?: string; // 行政区划编码（唯一）
  parentCode?: string; // 上级行政区划编码
  areaType?: number; // 节点类型（1国 2省 3市 4县区 5街道 6村）
  orderNum?: number; // 显示顺序
  status?: number; // 节点状态（0 开启 1 关闭）
  namePath?: string; // 名称路径
  codePath?: string; // 编码路径
  longitude?: string; // 经度
  latitude?: string; // 纬度
}

export interface AreaVO extends BaseEntity {
  id: string;
  parentId: string;
  label: string;
  type: number;
  children?: AreaVO[]; // 递归结构
}

//操作类型
export enum OperationType {
  Dispose = 'Dispose', // 工单处理
  Assign = 'Assign', // 指派人员
  Detail = 'Detail', // 工单详情
  Abandon = 'Abandon', // 废弃工单
  Allocation = 'Allocation' // 分配站点
}

//工单操作类型名称映射
export const operationTypeName: Record<OperationType, string> = {
  [OperationType.Dispose]: '工单处理',
  [OperationType.Assign]: '指派人员',
  [OperationType.Detail]: '工单详情',
  [OperationType.Abandon]: '废弃工单',
  [OperationType.Allocation]: '分配站点'
};

//工单类型
export enum WorkOrderType {
  GAS_ACCOUNT_PRECHECK = 'gas_account_precheck', // 初审工单
  GAS_ACCOUNT_RECHECK = 'gas_account_recheck', // 复审工单
  BOTTLE_RENTAL = 'bottle_rental', // 钢瓶租赁工单
  GAS_ACCOUNT_CLOSE = 'gas_account_close', // 退户
  BOTTLE_RECYCLE = 'bottle_recycle', // 废瓶回收
  BOTTLE_RETURN = 'bottle_return', // 钢瓶退瓶
  ACCESSORY_DELIVERY = 'accessory_delivery' // 配件配送
}

//工单返回值类型映射
export const WorkOrderTypeMap: Record<string, string> = {
  [WorkOrderType.GAS_ACCOUNT_PRECHECK]: 'precheck',
  [WorkOrderType.GAS_ACCOUNT_RECHECK]: 'recheck',
  [WorkOrderType.BOTTLE_RECYCLE]: 'bottleRecycle',
  [WorkOrderType.BOTTLE_RENTAL]: 'bottleRental',
  [WorkOrderType.BOTTLE_RETURN]: 'bottleReturn',
  [WorkOrderType.GAS_ACCOUNT_CLOSE]: 'gasAccountClose',
  [WorkOrderType.ACCESSORY_DELIVERY]: 'accessoryOrder'
};

//工单名称映射
export const workOrderTypeName: Record<WorkOrderType, string> = {
  [WorkOrderType.GAS_ACCOUNT_PRECHECK]: '新开户初审',
  [WorkOrderType.GAS_ACCOUNT_RECHECK]: '新开户复审',
  [WorkOrderType.BOTTLE_RENTAL]: '钢瓶租赁',
  [WorkOrderType.GAS_ACCOUNT_CLOSE]: '退户',
  [WorkOrderType.BOTTLE_RECYCLE]: '废瓶回收',
  [WorkOrderType.BOTTLE_RETURN]: '钢瓶退瓶',
  [WorkOrderType.ACCESSORY_DELIVERY]: '配件配送'
};

export enum recheckStatus {
  WaitAssign, //0 带指派
  WaitReview, // 1 待审核
  reviewPass, //2 复审通过
  unReviewPass //3 复审不通过
}

export enum WorkOrderStatus {
  WaitAssign, //0 待指派
  WaitProcess, //1 待处理
  Completed, // 2已完成
  Abandoned //3 已废弃
}
