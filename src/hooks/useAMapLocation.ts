import AMapLoader from '@amap/amap-jsapi-loader';

export const useAMapLocation = () => {
  let AMap: any;

  const load = async () => {
    if (!AMap) {
      AMap = await AMapLoader.load({
        key: '58a54e65843591cac1380d878ef065d5', //高德key密钥
        version: '2.0',
        plugins: ['AMap.Geolocation']
      });
    }
    return AMap;
  };

  const getLocation = async () => {
    const AMap = await load();
    return new Promise((resolve, reject) => {
      const geo = new AMap.Geolocation({
        enableHighAccuracy: true, // 启用高精度定位
        timeout: 30000,
        zoomToAccuracy: true,
        convert: true,
        showButton: false,
        showMarker: false,
        showCircle: false,
        extensions: 'all'
      });
      geo.getCurrentPosition((status: string, res: any) => {
        status === 'complete' ? resolve(res.position) : reject(res);
      });
    });
  };

  return { getLocation };
};
