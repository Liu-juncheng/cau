// 协议文档查询参数类型
export interface agreementQuery {
  pageNum: number;
  pageSize: number;
  signerName?: string;
  signerMobile?: string;
  signStatus?: number;
}

// 协议文档返回数据类型
export interface agreementVO {
  id: string | number;
  customerId: number;
  edocId: number;
  signerName: string;
  signerMobile: string;
  signStatus: number;
  signTime: string;
  signPreviewUrl: string;
  signFileUrl: string;
  remark: string;
}

// 协议文档表单类型
export interface agreementForm {
  id?: string | number;
  customerId: number | string;
  edocId: number | string;
  signerName: string;
  signerMobile: string;
  remark: string;
}
