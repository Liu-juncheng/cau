import { defineStore } from 'pinia';

interface DetailParams {
  cardId: string;
  tabsType: Object;
}

export const useDataBoardStore = defineStore(
  'dataBoard',
  () => {
    const detailParams = ref<DetailParams | null>(null);

    const setDetailParams = (params: DetailParams) => {
      detailParams.value = params;
    };

    const getDetailParams = (): DetailParams | null => {
      return detailParams.value;
    };

    return {
      detailParams,
      setDetailParams,
      getDetailParams
    };
  },
  {
    // 持久化配置
    persist: {
      key: 'dataBoard-store', // 存储的 key
      storage: sessionStorage // 默认 localStorage，可以改为 sessionStorage
    }
  }
);
