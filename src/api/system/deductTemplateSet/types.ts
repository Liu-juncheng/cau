export interface BizCommissionTemplateItem {
  id?: string | number;
  templateId?: string | number;
  commissionType?: number;
  bizCode?: string;
  itemName?: string;
  quantity?: number;
  quantityUnit?: string;
  amount?: number;
  amountUnit?: string;
  sortOrder?: number;
  status?: number;
  remark?: string;
}

export interface DeductTemplateVO extends BaseEntity {
  id: string | number;
  templateName: string;
  remark: string;
  status: number;
  orderEnabled: number;
  workOrderEnabled: number;
  complaintEnabled: number;
  createBy: string | number;
  createDept: string | number;
  createTime: string;
  updateBy: string | number;
  updateTime: string;
  items: BizCommissionTemplateItem[];
  orderItems: BizCommissionTemplateItem[];
  workOrderItems: BizCommissionTemplateItem[];
  complaintItems: BizCommissionTemplateItem[];
}

export interface OrderDeductItem {
  id?: string | number;
  commissionType: number;
  bizCode: string;
  itemName: string;
  quantity: number;
  quantityUnit: string;
  amount: number;
  amountUnit: string;
  sortOrder?: number;
  status: number;
  remark: string;
}

export interface WorkOrderDeductItem {
  id?: string | number;
  commissionType: number;
  bizCode: string;
  itemName: string;
  quantity: number;
  quantityUnit: string;
  amount: number;
  amountUnit: string;
  sortOrder?: number;
  status: number;
  remark: string;
}

export interface ComplaintDeductItem {
  id?: string | number;
  commissionType: number;
  bizCode: string;
  itemName: string;
  quantity: number;
  quantityUnit: string;
  amount: number;
  amountUnit: string;
  sortOrder?: number;
  status: number;
  remark: string;
}

export interface DeductTemplateQuery extends PageQuery {
  templateName?: string;
  status?: number;
}

export interface DeductTemplateForm {
  id?: string | number;
  templateName: string;
  remark: string;
  status: number;
  orderEnabled: number;
  workOrderEnabled: number;
  complaintEnabled: number;
  items: BizCommissionTemplateItem[];
  createBy?: string | number;
  createDept?: string | number;
  createTime?: string;
  updateBy?: string | number;
  updateTime?: string;
}
