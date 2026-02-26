// 发票管理查询参数类型
export interface invoiceQuery extends PageQuery {
  title?: string; // 抬头
  startTime?: string; // 申请开始时间
  customerMobile?: string | number; // 客户手机号
  idCardNo?: string | number; // 身份证号
  titleType?: number | string; // 抬头类型
  endTime?: string; // 申请结束时间
  status?: boolean; // 状态
  invoiceCode?: string; // 发票号码
  customerName?: string; // 客户名称
  bizType?: number; // 业务类型 1-订单；2-工单
  bizCode?: string; // 业务编号
}

// 发票管理返回数据类型
export interface invoiceVO {
  id: number;
  createDept: number;
  createBy: number;
  createTime: string;
  updateBy: number;
  updateTime: string;
  delFlag: string;
  titleId: number;
  title: string;
  taxNo: string;
  address: string;
  tel: string;
  bank: string;
  bankAccount: string;
  titleType: number;
  bizId: number;
  bizCode: string;
  bizType: number;
  amount: number;
  invoicePath: string;
  invoiceCode: string;
  invoiceAmount: number;
  drawer_by: number;
  drawer_name: string;
  drawer_time: string;
  drawer_remark: string;
  status: boolean;
  email: string;
  remark: string;
  userId: number;
  customerId: number;
  customerName: string;
  customerMobile: string;
  idCardNo: string;
}

// 发票管理表单类型 - 主要用于开票完成
export interface invoiceForm {
  id?: number;
  customerName: string;
  idCardNo: string | number;
  customerMobile: string | number;
  titleType: string | number;
  invoicePath: string;
  invoiceCode: string;
  invoiceAmount: number;
  titleTypeText?: string;
  bizType?: string | number | undefined;
  remark?: string;
  idCard?: string;
}
