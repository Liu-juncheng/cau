import request from '@/utils/request';
import { ProductBrandQuery, ProductBrandVO, ProductBrandForm } from './types';
import { AxiosPromise } from 'axios';

// 查询商品品牌列表
export function getProductBrandList(query: ProductBrandQuery): AxiosPromise<ProductBrandVO[]> {
  return request({
    url: '/biz/erp/commodity/brand',
    method: 'get',
    params: query
  });
}

// 获取商品品牌详细信息
export function getProductBrandDetail(id: string | number) {
  return request({
    url: `/biz/erp/commodity/brand/${id}`,
    method: 'get'
  });
}

// 新增商品品牌
export function addProductBrand(data: ProductBrandForm) {
  return request({
    url: '/biz/erp/supplier',
    method: 'post',
    data: data
  });
}

// 修改商品品牌
export function updateProductBrand(data: ProductBrandForm) {
  return request({
    url: '/biz/erp/supplier',
    method: 'put',
    data: data
  });
}

// 删除商品品牌
export function delProductBrand(id: number | string | Array<number | string>) {
  return request({
    url: `/biz/erp/supplier/${id}`,
    method: 'delete'
  });
}

// 获取模拟品牌下拉数据
export function getBrandOptions() {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { value: 1, label: '美的' },
          { value: 2, label: '格力' },
          { value: 3, label: '海尔' },
          { value: 4, label: '西门子' },
          { value: 5, label: '松下' }
        ]
      });
    }, 100);
  });
}

// 获取模拟分类下拉数据
export function getCategoryOptions() {
  // 模拟数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: [
          { value: 1, label: '家用电器' },
          { value: 2, label: '数码产品' },
          { value: 3, label: '家具用品' },
          { value: 4, label: '厨房用具' },
          { value: 5, label: '个人护理' }
        ]
      });
    }, 100);
  });
}

// 模拟获取商品品牌列表数据
export function mockGetProductBrandList(query: ProductBrandQuery): AxiosPromise<any> {
  // 模拟数据
  const mockData = [
    {
      id: 1,
      name: '空调A款',
      code: 'AC-001',
      brandId: 1,
      categoryId: 1,
      createBy: 'admin',
      createTime: '2023-01-15 09:30:00'
    },
    {
      id: 2,
      name: '冰箱B款',
      code: 'RF-002',
      brandId: 2,
      categoryId: 1,
      createBy: 'admin',
      createTime: '2023-02-20 14:45:00'
    },
    {
      id: 3,
      name: '洗衣机C款',
      code: 'WM-003',
      brandId: 3,
      categoryId: 1,
      createBy: 'manager',
      createTime: '2023-03-10 11:20:00'
    },
    {
      id: 4,
      name: '微波炉D款',
      code: 'MW-004',
      brandId: 4,
      categoryId: 4,
      createBy: 'operator',
      createTime: '2023-04-05 16:10:00'
    },
    {
      id: 5,
      name: '电饭煲E款',
      code: 'RC-005',
      brandId: 5,
      categoryId: 4,
      createBy: 'supervisor',
      createTime: '2023-05-12 10:05:00'
    }
  ];

  // 根据查询条件过滤数据
  let filteredData = [...mockData];
  if (query.name) {
    filteredData = filteredData.filter((item) => item.name.includes(query.name as string));
  }

  // 模拟分页（这里简化处理）
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: filteredData,
        total: filteredData.length
      });
    }, 300);
  });
}
