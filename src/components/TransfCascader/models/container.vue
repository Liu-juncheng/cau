<template>
  <krry-box
    ref="country"
    :operation="boxOperation[0]"
    :operationSelect="boxOperationSelect[0]"
    :title="boxTitle[0]"
    :operate-id="0"
    :district-list="countryList"
    :filterable="filterable"
    :filter-placeholder="filterPlaceholder"
    :areaEditData="areaEditData"
    :clearSearchWord="clearSearchWord"
    @check-district="checkCountry"
    @add-checked="handleCheckAdd"
    @selected-checked="selectedCountry"
  />
  <krry-box
    ref="prov"
    :operation="boxOperation[1]"
    :operationSelect="boxOperationSelect[1]"
    :title="boxTitle[1]"
    :operate-id="1"
    :district-list="provList"
    :filterable="filterable"
    :filter-placeholder="filterPlaceholder"
    :areaEditData="areaEditData"
    :disabledFooter="disableProv"
    :clearSearchWord="clearSearchWord"
    @check-district="checkProvince"
    @add-checked="handleCheckAdd"
    @selected-checked="selectedProv"
  />
  <krry-box
    ref="city"
    :operation="boxOperation[2]"
    :operationSelect="boxOperationSelect[2]"
    :title="boxTitle[2]"
    :operate-id="2"
    :district-list="cityList"
    :filterable="filterable"
    :filter-placeholder="filterPlaceholder"
    :areaEditData="areaEditData"
    :disabledFooter="disableCity"
    :clearSearchWord="clearSearchWord"
    @check-district="checkCity"
    @add-checked="handleCheckAdd"
    @selected-checked="selectedCity"
  />
  <el-icon><DArrowRight /></el-icon>
  <krry-box
    ref="area"
    :operation="boxOperation[3]"
    :title="boxTitle[3]"
    :operate-id="3"
    :district-list="areaList"
    :filterable="filterable"
    :areaEditData="areaEditData"
    :filter-placeholder="filterPlaceholder"
    :disabledFooter="disableArea"
    :clearSearchWord="clearSearchWord"
    @check-district="checkArea"
    @selected-checked="selectedArea"
    @delete-checked="deleteCheck"
  />
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import krryBox from './models/box';
import { getCountryList, getCountryBatchList } from '@/api/regionalism';
import { formatRegionData } from '@/utils/index';
import { regionFormatVO } from '@/api/regionalism/types';

const emit = defineEmits(['selected-checked']);
import cache from '@/plugins/cache';

// 接收父组件传递的 props
const props = defineProps({
  boxTitle: Array,
  boxOperation: Array,
  boxOperationSelect: Array,
  selectedData: Array, // 已选数据
  onChangeSelected: Function,
  filterable: Boolean,
  filterPlaceholder: String,
  areaEditData: Array
});

// ref 定义子组件
const country = ref(null);
const prov = ref(null);
const city = ref(null);
const area = ref(null);

// 响应式数据
const countryList = ref<regionFormatVO[]>([]);
const provList = ref<regionFormatVO[]>([]);
const cityList = ref<regionFormatVO[]>([]);
const areaList = ref<regionFormatVO[]>([]);

//用于缓存原始数据
const originalCountryList = ref<regionFormatVO[]>([]);
const originalProvList = ref<regionFormatVO[]>([]);
const originalCityList = ref<regionFormatVO[]>([]);

const disableProv = ref(true);
const disableCity = ref(true);
const disableArea = ref(true);
const clearSearchWord = ref(false);

const areaEditData = ref<number[]>([]);

//获取国家数据
const getCountry = async () => {
  const { data } = await getCountryList(0);
  originalCountryList.value = formatRegionData(data);
  //编辑去掉已存在的数据
  if (areaEditData.value.length > 0) {
    const list = data.filter((item) => !areaEditData.value.some((areaItem: unknown) => areaItem === item.id));
    countryList.value = formatRegionData(list);
  } else {
    countryList.value = formatRegionData(data);
  }
  console.log('国家数据', countryList.value);
  nextTick(() => {
    if (country.value) {
      country.value.clearSelections();
    }
  });
};

/**
 * @description 国家选择
 * @param val
 */
const checkCountry = async (val: regionFormatVO[]) => {
  console.log('点击的-国家点击--获取省份', val);
  console.log('点击的-国家点击--查看当前的省份数据', provList.value);
  cache.local.setJSON('countryList', val || []);
  if (val?.length > 0) {
    disableProv.value = false;
    disableCity.value = true;
    disableArea.value = true;
  } else {
    disableProv.value = true;
    disableCity.value = true;
    disableArea.value = true;
  }
  if (val.length) {
    const params = val[val.length - 1];
    const { data } = await getCountryList(params.id);
    const newList = formatRegionData(data);
    originalProvList.value = formatRegionData(data);
    provList.value = newList;
    cityList.value = [];
  } else {
    provList.value = [];
    cityList.value = [];
    areaList.value = [];
  }

  nextTick(() => {
    if (country.value) {
      prov.value.clearSelections();
    }
  });
};

/**
 * @description 省份选择
 * @param val
 */
const checkProvince = async (val: regionFormatVO[]) => {
  console.log('点击省份-获取城市数据', val);
  cache.local.setJSON('provList', val || []);
  if (val?.length > 0) {
    disableCity.value = false;
  } else {
    disableCity.value = true;
    disableArea.value = true;
  }

  if (val.length) {
    const params = val[val.length - 1];
    const { data } = await getCountryList(params.id);
    const newList = formatRegionData(data);
    originalCityList.value = formatRegionData(data);
    cityList.value = newList;
  } else {
    cityList.value = [];
  }

  nextTick(() => {
    if (country.value) {
      city.value.clearSelections();
    }
  });
};

/**
 * @description 城市选择
 * @param val
 */
//可能没有省/洲/市,需要合并查询
const checkCity = async (val: regionFormatVO[]) => {
  console.log('城市选择', val);
  console.log('城市选择=此时的区域数据', areaList.value);
  cache.local.setJSON('city', val || []);
};

const checkArea = async (val: regionFormatVO[]) => {
  console.log('区域点击选择-------暴露出去最终的数据', val);
  if (val?.length) {
    disableArea.value = false;
  } else {
    disableArea.value = true;
  }
};

watch(
  areaList,
  (val) => {
    if (val && val.length) {
      console.log('监听-暴露--区域数据', val);
      emit('selected-checked', val);
    }
  },
  {
    deep: true
  }
);

//回显地理数据
const assembleAreaData = async (data: number[]) => {
  console.log('回显地理位置的参数', data); //接口返回的地域
  const areaRes = await getCountryBatchList(data);
  console.log('回显地理位置的参数', areaRes);
  const newList = formatRegionData(areaRes.data || []);
  areaList.value = newList;
  nextTick(() => {
    if (country.value) {
      country.value.clearSelections();
    }
    if (area.value) {
      area.value.clearSelections();
    }
    disableProv.value = true;
    disableCity.value = true;
    disableArea.value = true;
  });
};

/**
 * 添加选中的国家到区域，同时从国家列表删除
 */
const handleCheckAdd = (val: regionFormatVO[]) => {
  console.log('添加处理', val);
  val.forEach((item) => {
    const exists = areaList.value.some((a) => a.id === item.id);
    if (item.level === 1) {
      if (!exists) {
        areaList.value.push(item);
      }
      const index = countryList.value.findIndex((c) => c.id === item.id);
      if (index !== -1) {
        countryList.value.splice(index, 1);
      }
      provList.value = [];
      cityList.value = [];
    }

    if (item.level === 2) {
      if (!exists) {
        areaList.value.push(item);
      }
      const index = provList.value.findIndex((c) => c.id === item.id);
      if (index !== -1) {
        provList.value.splice(index, 1);
      }
      cityList.value = [];
    }

    if (item.level === 3) {
      if (!exists) {
        areaList.value.push(item);
      }
      const index = cityList.value.findIndex((c) => c.id === item.id);
      if (index !== -1) {
        cityList.value.splice(index, 1);
      }
    }
  });
};

const selectedCountry = () => {};

const selectedProv = () => {};

const selectedCity = () => {};

const selectedArea = (val) => {};

const restoreItem = (item, originalList, currentList) => {
  console.log('当前的item,', item);
  console.log('当前的item-缓存-originalList', originalList);
  console.log('当前的item---currentList当前的', currentList);
  // 从区域删除
  const index = areaList.value.findIndex((a) => a.id === item.id);
  if (index !== -1) {
    areaList.value.splice(index, 1);
  }

  // 如果当前列表已经有了，就不再添加
  const exists = currentList.value.some((c) => c.id === item.id);
  if (exists) {
    console.log(`不重复添加: ${item.label}`);
    return;
  }
  console.log('编辑时，缓存数据不存在', originalList);
  // 找到原始顺序里的位置
  const originalIndex = originalList.value.findIndex((o) => o.id === item.id);
  // 计算应该插回的位置（保证顺序）
  let insertIndex = currentList.value.findIndex((c) => originalList.value.findIndex((o) => o.id === c.id) > originalIndex);

  if (insertIndex === -1) {
    currentList.value.push(item);
  } else {
    currentList.value.splice(insertIndex, 0, item);
  }
};

//移除选择地域
const deleteCheck = (val: regionFormatVO[]) => {
  val.forEach((item) => {
    if (item.level === 1) {
      restoreItem(item, originalCountryList, countryList);
      if (country.value) {
        country.value.clearSelections();
      }
    }
    if (item.level === 2) {
      restoreItem(item, originalProvList, provList);
      if (prov.value) {
        prov.value.clearSelections();
      }
    }
    if (item.level === 3) {
      restoreItem(item, originalCityList, cityList);
      if (city.value) {
        city.value.clearSelections();
      }
    }
  });

  if (!areaList.value.length) {
    disableArea.value = true;
  }
};

// 清空所有搜索内容
const clearAllSearchContent = () => {
  if (country.value) country.value.clearSelections();
  if (prov.value) prov.value.clearSelections();
  if (city.value) city.value.clearSelections();
  if (area.value) area.value.clearSelections();
  disableProv.value = true;
  disableCity.value = true;
  disableArea.value = true;
};

watch(
  () => props.areaEditData,
  (val) => {
    console.log('val---', val);
    if (val && props.areaEditData && props.areaEditData?.length > 0) {
      //回显地理数据
      areaEditData.value = props.areaEditData;
      console.log('回显地理数据222', props.areaEditData);
      assembleAreaData(props.areaEditData);
    } else {
      areaEditData.value = [];
      provList.value = [];
      cityList.value = [];
      areaList.value = [];
      getCountry();
    }
  },
  {
    immediate: true,
    deep: true
  }
);

defineExpose({
  clearAllSearchContent
});

// 生命周期
onMounted(() => {
  getCountry();

  nextTick(() => {
    clearAllSearchContent();
  });
});
</script>

<style scoped lang="scss">
.inner-center {
  margin: 0 5px;
}
</style>
