<template>
  <!-- 国家 -->
  <el-col style="flex: 1">
    <el-form-item v-if="showCountry" label="国家">
      <el-select
        v-model="innerValue.countryId"
        clearable
        filterable
        fit-input-width
        placeholder="请选择"
        @change="handleChangeCountry"
        :disabled="disabled"
      >
        <el-option v-for="item in countryList" :key="item.id" :label="item.label" :value="item.id" />
      </el-select>
    </el-form-item>
  </el-col>

  <!-- 省份 -->
  <el-col style="flex: 1">
    <el-form-item v-if="showProvince" label="省份">
      <el-select
        v-model="innerValue.provinceId"
        clearable
        filterable
        fit-input-width
        placeholder="由国家联动"
        @change="handleChangeProvince"
        :disabled="!provList.length || disabled"
      >
        <el-option v-for="item in provList" :key="item.id" :label="item.label" :value="item.id" />
      </el-select>
    </el-form-item>
  </el-col>

  <!-- 城市 -->
  <el-col style="flex: 1">
    <el-form-item v-if="showCity" label="城市">
      <el-select
        v-model="innerValue.cityId"
        clearable
        filterable
        placeholder="由省份联动"
        fit-input-width
        @change="handleChangeCity"
        :disabled="!cityList.length || disabled"
      >
        <el-option v-for="item in cityList" :key="item.id" :label="item.label" :value="item.id" />
      </el-select>
    </el-form-item>
  </el-col>

  <!-- 区域 -->
  <el-col style="flex: 1">
    <el-form-item v-if="showRegion" label="区域">
      <el-select v-model="innerValue.regionId" clearable filterable placeholder="请选择区域" @change="handleChangeRegion" :disabled="disabled">
        <el-option v-for="item in regionList" :key="item.id" :label="item.regionName" :value="item.id" />
      </el-select>
    </el-form-item>
  </el-col>
</template>

<script setup lang="ts">
import { getCountryList, getCountryBatchList, getRegionList } from '@/api/regionalism';
import { formatRegionData } from '@/utils/index';
import { ElEmpty } from 'element-plus';

const props = defineProps({
  //vue3 v-model默认props值为modelValue
  modelValue: {
    type: Object,
    default: () => ({
      country: '',
      countryId: '',
      province: '',
      provinceId: '',
      city: '',
      cityId: '',
      regionId: ''
    })
  },
  editProvinceList: { type: Array, default: [] },
  editCityList: { type: Array, default: [] },
  showCountry: { type: Boolean, default: true },
  showProvince: { type: Boolean, default: true },
  showCity: { type: Boolean, default: true },
  showRegion: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'change']);

// ---------------- 数据 ----------------
const innerValue = ref({ ...props.modelValue });

const countryList = ref([]);
const provList = ref([]);
const cityList = ref([]);
const regionList = ref([]);
const regionAllList = ref([]);
const regionUniqueList = ref([]);

// ---------------- 获取地理数据 ----------------
const getCountry = async () => {
  const { data } = await getCountryList(0);
  countryList.value = formatRegionData(data);
};

const getRegion = async () => {
  const res = await getRegionList();
  regionAllList.value = res.rows || [];
  const unique = [...new Map(res.rows.map((item) => [item.id, item])).values()];
  regionList.value = unique;
  regionUniqueList.value = unique;
};

// ---------------- 联动逻辑 ----------------
const handleChangeCountry = async (val: number) => {
  innerValue.value.provinceId = '';
  innerValue.value.cityId = '';
  innerValue.value.regionId = '';
  if (!val) {
    provList.value = [];
    cityList.value = [];
    regionList.value = regionUniqueList.value;
    emitValue();
    return;
  }

  //获取名称,新增时需要传入
  const currentCountry = countryList.value.find((item) => item.id === val);
  innerValue.value.country = currentCountry?.label;

  const { data } = await getCountryList(val);
  provList.value = formatRegionData(data);

  const list = regionAllList.value.filter((item) => item.locationId === val);
  regionList.value = list.length ? list : regionUniqueList.value;
  emitValue();
};

const handleChangeProvince = async (val: number) => {
  innerValue.value.cityId = '';
  innerValue.value.regionId = '';
  if (!val) {
    cityList.value = [];
    regionList.value = regionUniqueList.value;
    emitValue();
    return;
  }

  const currentProv = provList.value.find((item) => item.id === val);
  innerValue.value.province = currentProv?.label;

  const { data } = await getCountryList(val);
  cityList.value = formatRegionData(data);
  const list = regionAllList.value.filter((item) => item.locationId === val);
  regionList.value = list.length ? list : regionUniqueList.value;
  emitValue();
};

const handleChangeCity = (val: number) => {
  innerValue.value.regionId = '';

  const currentCity = cityList.value.find((item) => item.id === val);
  innerValue.value.city = currentCity?.label;

  const list = regionAllList.value.filter((item) => item.locationId === val);
  regionList.value = list.length ? list : regionUniqueList.value;
  emitValue();
};

const handleChangeRegion = () => {
  emitValue();
};

// ---------------- 同步外部值 ----------------
const emitValue = () => {
  emit('update:modelValue', { ...innerValue.value });
  emit('change', { ...innerValue.value });
};

// ======== 重置方法========
const reset = () => {
  innerValue.value = {
    country: '',
    countryId: '',
    province: '',
    provinceId: '',
    city: '',
    cityId: '',
    regionId: ''
  };
  provList.value = [];
  cityList.value = [];
  regionList.value = regionUniqueList.value;
};

watch(
  () => props.modelValue,
  async (val) => {
    innerValue.value = { ...val };
  },
  {
    deep: true,
    immediate: true
  }
);

watch(
  () => [props.editProvinceList, props.editCityList],
  ([newProvList, newCityList]) => {
    if (newProvList && newProvList.length) {
      provList.value = newProvList;
    }
    if (newCityList && newCityList.length) {
      cityList.value = newCityList;
    }
  },
  { immediate: true, deep: true }
);

// ---------------- 初始化 ----------------
onMounted(async () => {
  await Promise.all([getCountry(), getRegion()]);
  console.log('初始化---', props.modelValue);
});

defineExpose({ reset });
</script>

<style scoped></style>
