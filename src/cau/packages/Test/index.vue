<template>
  <div class="view-content">
    <cau-crud
      ref="crudRef"
      :crud="crud"
      :columns="columns"
      :query-params-init="initQueryParams"
      :form-init="initFormData"
      :before-save="beforeSave"
      :dialog-options="{ mode: 'popup', width: '50%' }"
      :oprationWidth="'160px'"
      :show-index="true"
      :border="true"
      @row-click="handleRowClick"
      :power="['insert', 'update', 'delete', 'detail']"
    >
      <template #condition="{ params }">
        <el-form-item label="名称" prop="name">
          <el-input v-model="params.name" placeholder="请输入名称" clearable @keyup.enter="Query" />
        </el-form-item>

        <el-form-item label="名称" prop="name">
          <el-input v-model="params.name" placeholder="请输入名称" clearable @keyup.enter="Query" />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="params.name" placeholder="请输入名称" clearable @keyup.enter="Query" />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="params.name" placeholder="请输入名称" clearable @keyup.enter="Query" />
        </el-form-item>
      </template>

      <template #form="{ form, isNew }">
        <el-row :gutter="20">
          <el-col :span="12">
            <cau-form-item label="名称22" field="name" required>
              <el-input v-model="form.name" placeholder="请输入名称" />
            </cau-form-item>
          </el-col>
          <el-col :span="12">
            <cau-form-item label="编码" field="code" :rules="[{ pattern: /^[A-Z]/, message: '必须以大写字母开头' }]">
              <el-input v-model="form.code" placeholder="请输入编码" />
            </cau-form-item>
          </el-col>
          <el-col :span="24">
            <cau-form-item label="备注" field="remark">
              <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
            </cau-form-item>
          </el-col>
        </el-row>
      </template>
    </cau-crud>
  </div>
</template>

<script setup name="CommodityCategory" lang="ts">
import { ref } from 'vue';
import CauCrud from '@/cau/packages/Crud/index.vue';
import { CRUD } from '@/cau/utils/crud';
import cauFormItem from '@/cau/packages/Form/src/cau-form-item.vue';

const crudRef = ref();
const categoryFormRef = ref();

const crud = CRUD('/biz/erp/commodity/category', {
  registryKey: 'commodityCategory',
  querySuffix: ''
});

const columns = [
  { prop: 'name', label: '名称', align: 'center' },
  { prop: 'code', label: '编码', align: 'center' },
  { prop: 'remark', label: '备注', align: 'center', showOverflowTooltip: true }
];

const initQueryParams = {
  name: ''
};

const initFormData = {
  name: '',
  code: '',
  remark: ''
};

const rules = {
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  code: [{ required: true, message: '编码不能为空', trigger: 'blur' }]
};

const Query = () => {
  crudRef.value?.Query();
};

const beforeSave = async (form: any) => {
  if (!categoryFormRef.value) return true;

  return new Promise<boolean>((resolve) => {
    categoryFormRef.value.validate((valid: boolean) => {
      resolve(valid);
    });
  });
};

const handleRowClick = (row: any) => {
  console.log('行数据：', row);
};
</script>

<style scoped lang="scss">
.view-content {
  .cau-crud {
    // padding: unset;
    // background: skyblue;
  }
}
</style>
