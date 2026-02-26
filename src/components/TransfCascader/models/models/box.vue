<template>
  <div class="el-transfer-panel district-panel">
    <!-- header -->
    <div class="el-transfer-panel__header">
      <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">
        {{ title }}
      </el-checkbox>
      <span class="check-number"> {{ selectedDistrict.length }}/{{ districtListMock.length }} </span>
    </div>

    <!-- body -->
    <div class="el-transfer-panel__body">
      <div v-if="filterable" class="el-transfer-panel__filter el-input el-input--small el-input--prefix">
        <el-input v-model="searchWord" :placeholder="filterPlaceholder" size="small" prefix-icon="Search" class="el-input__inner" clearable />
      </div>

      <el-checkbox-group v-if="districtListMock.length > 0" v-model="selectedDistrict" :class="{ expand: !filterable }" @change="handleCheckedChange">
        <el-checkbox v-for="city in districtListMock" :key="city.id" class="el-transfer-panel__item" :disabled="city.disabled" :value="city">
          {{ operateId === 3 ? city.mergerName : city.label }}
        </el-checkbox>
      </el-checkbox-group>
      <p class="no-data" v-else>无数据</p>
    </div>

    <!-- footer -->
    <div class="vip-footer">
      <div class="footer-add">
        <el-button link type="primary" size="small" round @click="checkedSelected" :disabled="disabledFooter">
          <span>{{ operation }}</span>
        </el-button>
      </div>
      <div class="footer-select">
        <el-button link type="primary" size="small" round @click="checkedSlectAdd" :disabled="!selectedDistrict.length">
          <span>{{ operationSelect }}</span>
        </el-button>
      </div>
    </div>

    <el-dialog
      ref="formDialogRef"
      :title="`新增${title}`"
      v-model="visible"
      width="550px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false"
      :destroy-on-close="true"
    >
      <div class="box-container">
        <el-form ref="formParamsRef" :rules="rules" :model="formParams" v-loading="loading" label-width="auto">
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item label="编码" prop="code">
                <el-input v-model="formParams.code" placeholder="请输入编码" maxlength="50" show-word-limit />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item label="名称" prop="name" required>
                <el-input v-model="formParams.name" placeholder="请输入名称" maxlength="50" show-word-limit />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="back()">取 消</el-button>
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { addCountry, addProvince, addCity } from '@/api/regionalism';
const { proxy } = getCurrentInstance();
import { regionFormatVO } from '@/api/regionalism/types';

import cache from '@/plugins/cache';

const props = defineProps({
  title: String,
  operation: String,
  operationSelect: String,
  operateId: Number,
  districtList: Array,
  filterable: Boolean,
  filterPlaceholder: String,
  areaEditData: Array,
  disabledFooter: Boolean,
  clearSearchWord: Boolean
});

const emit = defineEmits(['check-district', 'selected-checked', 'delete-checked', 'add-checked']);

// state
const districtListMock = ref([]);
const selectedDistrict = ref([]);
const isIndeterminate = ref(false);
const checkAll = ref(false);
const searchWord = ref('');

const formParamsRef = ref<ElFormInstance>();
const visible = ref(false);
const loading = ref(false);
const formParams = ref({
  code: '',
  name: ''
});

const rules = {
  name: [{ required: true, trigger: 'blur', message: '请输入名称' }]
};

// 新增：保存的选中状态
const savedSelections = ref([]);

// 初始化
const getDistrict = () => {
  districtListMock.value = props.districtList || [];
  if (!props.areaEditData?.length) {
    selectedDistrict.value = [];
  }
};

watch(
  () => props.districtList,
  () => {
    getDistrict();
  },
  {
    immediate: true,
    deep: true
  }
);

watch(districtListMock, () => {
  if (selectedDistrict.value.length === 0) {
    checkAll.value = false;
    isIndeterminate.value = false;
  }
});

watch(checkAll, (val) => {
  if (districtListMock.value.length === 0) {
    checkAll.value = false;
  }
});

// 单选和全选将选中的参数通过emit传递出去
//单选
const handleCheckedChange = (value) => {
  const checkedCount = value.length;
  checkAll.value = checkedCount === districtListMock.value.length;
  isIndeterminate.value = checkedCount > 0 && checkedCount < districtListMock.value.length;

  emit('check-district', value);
  console.log('单选暴露出去', value);
};

//全选
const handleCheckAllChange = (val) => {
  console.log('全选----', val);
  selectedDistrict.value = val ? districtListMock.value.filter((v) => !v.disabled).map((v) => v) : [];
  isIndeterminate.value = false;

  console.log('全选---后的数据', selectedDistrict.value);
  emit('check-district', selectedDistrict.value);
};

const checkedSelected = () => {
  console.log('object.---', props.operateId);
  if (props.operateId !== 3) {
    visible.value = true;
    formParams.value = {
      code: '',
      name: ''
    };
  } else {
    console.log('点击删除-查看当前勾选的-', selectedDistrict.value);
    emit('delete-checked', selectedDistrict.value);
  }
};

//添加到区域列表
const checkedSlectAdd = () => {
  emit('add-checked', selectedDistrict.value);
};

//添加国家省/省市/区
const handleSubmit = () => {
  loading.value = false;
  console.log('输入表单', formParams.value);
  formParamsRef.value?.validate(async (valid) => {
    if (valid) {
      //区分国家/省/市/区的添加
      //添加国家
      if (props.operateId === 0) {
        console.log('添加国家-表单', formParams.value);
        const res = await addCountry(formParams.value);
        console.log('添加国家成功-', res);
        districtListMock.value.push({
          id: res.data,
          label: formParams.value.name,
          code: formParams.value.code
        });
        console.log('push后的值', districtListMock.value);
        visible.value = false;
        proxy?.$modal.msgSuccess('添加成功');
        //添加省,州
      } else if (props.operateId === 1) {
        const countryList = cache.local.getJSON('countryList');
        console.log('缓存国家数据', countryList);
        if (countryList.length > 0) {
          for (let index = 0; index < countryList.length; index++) {
            const element = countryList[index];
            const res = await addProvince({ ...formParams.value, countryId: element.id });
            console.log('添加省份成功-', res);

            districtListMock.value.push({
              id: res.data,
              label: formParams.value.name,
              code: formParams.value.code
            });
            if (index === countryList.length - 1) {
              visible.value = false;
              proxy?.$modal.msgSuccess('添加成功');
            }
          }
        }
        //添加城市
      } else if (props.operateId === 2) {
        // 删除已选区域
        const provList = cache.local.getJSON('provList');
        if (provList.length > 0) {
          for (let index = 0; index < provList.length; index++) {
            const element = provList[index];
            const res = await addCity({ ...formParams.value, stateId: element.id });
            console.log('添加城市成功-', res);
            districtListMock.value.push({
              id: res.data,
              label: formParams.value.name,
              code: formParams.value.code
            });
            if (index === provList.length - 1) {
              visible.value = false;
              proxy?.$modal.msgSuccess('添加成功');
            }
          }
        }
      }
    } else {
      console.log('error submit!!');
    }
  });
};

watch(searchWord, (newWord) => {
  districtListMock.value = (props.districtList || []).filter((val) => val.label.includes(newWord));
});

const back = () => {
  visible.value = false;
  loading.value = false;
};

const uncheckById = (id) => {
  selectedDistrict.value = selectedDistrict.value.filter((item) => item.id !== id);
};

// 清空选中/搜索内容状态
const clearSelections = () => {
  selectedDistrict.value = [];
  savedSelections.value = [];
  checkAll.value = false;
  isIndeterminate.value = false;
  searchWord.value = '';
};

defineExpose({
  uncheckById,
  clearSelections
});

onMounted(() => {});
</script>

<style lang="scss" scoped>
.district-panel {
  flex: 1;
  border: 1px solid #ebeef5;
  margin-right: 6px;
  border-radius: 4px;
  overflow: hidden;
  background: #fff;
  display: inline-block;
  vertical-align: middle;
  max-height: 100%;
  box-sizing: border-box;
  position: relative;

  .el-transfer-panel__header {
    height: 40px;
    line-height: 40px;
    background: #f5f7fa;
    margin: 0;
    padding-left: 15px;
    border-bottom: 1px solid #ebeef5;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
    color: #000;
  }
  :deep(.el-transfer-panel__body) {
    height: 292px;
    padding: 6px 0;

    .el-transfer-panel__filter {
      line-height: 0;
    }

    .el-input__wrapper {
      height: 38px;
      line-height: 38px;
      width: 100%;
      font-size: 12px;
      box-sizing: border-box;
      border-radius: 16px;
    }
  }

  .el-checkbox-group {
    height: 240px;
    overflow: auto;
    &.expand {
      height: 290px;
    }

    .el-transfer-panel__item {
      display: block;
      overflow: unset;
      height: 40px;
      line-height: 34px;

      &:last-child {
        margin-bottom: 12px;
      }
    }
  }
  .check-number {
    position: absolute;
    right: 15px;
    top: 0;
    color: #909399;
    font-size: 12px;
    font-weight: 400;
  }
  .no-data {
    font-size: 14px;
    margin: 0;
    height: 30px;
    line-height: 30px;
    padding: 6px 15px 0;
    color: #909399;
    text-align: center;
  }
  .vip-footer {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 5px 0;
    text-align: center;
    border-top: 1px solid #ebeef5;
    .footer-add {
      border-bottom: 1px solid #ebeef5;
    }
    .footer-select,
    .footer-add {
      height: 40px;
      line-height: 40px;
    }
  }
}
</style>
