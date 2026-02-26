// 热线电话查询参数类型
export interface hotlineQuery {
  pageNum: number;
  pageSize: number;
}

// 热线电话返回数据类型
export interface hotlineVO {
  id: string | number;
  title: string;
  phone: string;
  createBy: string;
  createTime: string;
}

// 热线电话表单类型
export interface hotlineForm {
  id?: string | number;
  title: string;
  phone: string;
}
