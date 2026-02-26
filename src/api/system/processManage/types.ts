export interface ProcessQuery {
  pageNum?: number;
  pageSize?: number;
  processName?: string;
}

export interface ProcessVO {
  id: string | number;
  processCode: string;
  processName: string;
  description: string;
  status: number;
  sortOrder: number;
  createByName: string;
  createTime: string;
  remark: string;
  nodes: any;
}

export interface ProcessForm {
  id?: string | number;
  processCode: string;
  processName: string;
  description: string;
  status: number;
  sortOrder: number;
  remark: string;
  nodes: any;
}
