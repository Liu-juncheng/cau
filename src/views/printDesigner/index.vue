<template>
  <div class="flex-col">
    <!-- <img
      src="https://pre-asign.oss-cn-hangzhou.aliyuncs.com/api/e962bebf906a4e3d8eb030dd3db6025c.png?Expires=1768202349&OSSAccessKeyId=LTAI5t8gTptv6CMprB8T4dH4&Signature=qXC1sHKK2ENsmuF9VKsIdowiWdA%3D"
      alt="签章"
      style="width: 200px; height: 200px"
    />

    <img
      src="https://pre-asign.oss-cn-hangzhou.aliyuncs.com/upload/seal/1185293-2-dcf642/1767937170376ae8c6.png?Expires=1768202349&OSSAccessKeyId=LTAI5t8gTptv6CMprB8T4dH4&Signature=g70ki5GNvCBwswxVkiuA3YV2Yoo%3D"
      alt="签章"
      style="width: 200px; height: 200px"
    /> -->

    <div class="flex-row justify-center">
      <div class="head-operation">
        <!-- 纸张类型按钮 -->
        <el-button-group>
          <template v-for="(value, type) in paperTypes" :key="type">
            <el-button :type="curPaperType === type ? 'primary' : 'default'" @click="setPaper(type, value)">
              {{ type }}
            </el-button>
          </template>

          <!-- 自定义纸张 -->
          <el-popover placement="bottom" width="280" v-model:visible="paperPopVisible" trigger="click">
            <template #reference>
              <el-button :type="curPaperType === 'other' ? 'primary' : 'default'"> 自定义纸张 </el-button>
            </template>
            <!-- 弹出内容 -->
            <div class="flex-col" style="padding: 4px 0">
              <div style="font-size: 14px; font-weight: bold; margin-bottom: 8px">设置纸张宽高(mm)</div>
              <div class="flex-row align-center mb-2">
                <el-input v-model.number="paperWidth" type="number" placeholder="宽(mm)" size="small" style="width: 100px; text-align: center" />
                <span class="mx-2">~</span>
                <el-input v-model.number="paperHeight" type="number" placeholder="高(mm)" size="small" style="width: 100px; text-align: center" />
              </div>
              <el-button type="primary" size="small" style="width: 100%" @click="otherPaper"> 确定 </el-button>
            </div>
          </el-popover>
        </el-button-group>

        <!-- 缩小按钮 -->
        <el-button @click="changeScale(false)">
          <el-icon><ZoomOut /></el-icon>
        </el-button>
        <!-- 显示当前缩放百分比 -->
        <el-input :model-value="`${(scaleValue * 100).toFixed(0)}%`" disabled class="!w-[60px]" />
        <!-- 放大按钮 -->
        <el-button @click="changeScale(true)">
          <el-icon><ZoomIn /></el-icon>
        </el-button>

        <!--清空 -->
        <el-popconfirm title="是否确认清空?" confirm-button-text="确认" cancel-button-text="取消" icon-color="#626AEF" @confirm="clearPaper">
          <template #reference>
            <el-button icon="Close" type="danger">清空</el-button>
          </template>
        </el-popconfirm>

        <!-- 查看模板json -->
        <el-button type="primary" @click="viewJson"> 查看模板 JSON </el-button>
        <!-- 预览 -->
        <el-button type="primary" icon="View" @click="preView"> 预览 </el-button>
        <!-- 打印相关 -->
        <el-button type="primary" icon="Printer" @click.stop="print"> 浏览器打印</el-button>
        <el-button type="primary" icon="Printer" @click.stop="print2"> 直接打印(需要连接客户端)</el-button>
      </div>
    </div>
    <div class="flex-row" style="height: 87vh">
      <!--拖拽元素 -->
      <div class="flex-2 left">
        <div class="flex-row justify-center flex-wrap">
          <div class="title">基础元素</div>
          <div class="ep-draggable-item item" tid="defaultModule.text">
            <i class="iconfont sv-text" />
            <span>文本</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.image">
            <i class="iconfont sv-image" />
            <span>图片</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.longText">
            <i class="iconfont sv-longText" />
            <span>长文</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.table">
            <i class="iconfont sv-table" />
            <span>表格</span>
          </div>

          <div class="ep-draggable-item item" tid="defaultModule.emptyTable">
            <i class="iconfont sv-table" />
            <span>空白表格</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.html">
            <i class="iconfont sv-html" />
            <span>html</span>
          </div>

          <div class="ep-draggable-item item" tid="defaultModule.qrcode">
            <i class="iconfont sv-html" />
            <span>二维码</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.customText">
            <i class="iconfont sv-text" />
            <span>自定义</span>
          </div>

          <div class="title">辅助元素</div>
          <div class="ep-draggable-item item" tid="defaultModule.hline">
            <i class="iconfont sv-hline" />
            <span>横线</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.vline">
            <i class="iconfont sv-vline" />
            <span>竖线</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.rect">
            <i class="iconfont sv-rect" />
            <span>矩形</span>
          </div>
          <div class="ep-draggable-item item" tid="defaultModule.oval">
            <i class="iconfont sv-oval" />
            <span>圆形</span>
          </div>
        </div>
      </div>
      <div class="flex-5 center">
        <!-- 设计器的 容器 -->
        <div id="hiprint-printTemplate"></div>
      </div>
      <div class="flex-2 right">
        <!-- 元素参数的 容器 -->
        <div id="PrintElementOptionSetting"></div>
      </div>
    </div>

    <!-- 预览 -->
    <PrintPreview ref="previewRef" />
    <!-- 模板JSON -->
    <JsonView ref="jsonViewRef" :template="template" v-if="template" />
  </div>
</template>

<script setup lang="ts">
import './style/index.scss';
import { onMounted } from 'vue';
import { hiprint, defaultElementTypeProvider } from 'vue-plugin-hiprint';
import in_storage_panels from '@/views/printDesigner/templateJson/in_storage_panels'; //入库
import stock_panels from '@/views/printDesigner/templateJson/stock_panels'; //出库
import wage_statistics_panels from '@/views/printDesigner/templateJson/wage_statistics_panels'; //工资统计
import deposit_list_panels from '@/views/printDesigner/templateJson/deposit_list_panels'; //保证金单
import user_agreement from '@/views/printDesigner/templateJson/user_agreement'; //用户协议

const panel = ref(null);
//打印设计器实例
const hiprintTemplate = ref(null);

// 模板对象
const template = ref(null);

// 当前纸张信息
const curPaper = ref({
  type: 'A4',
  width: 210,
  height: 296.6
});

const paperTypes = ref({
  'A3': {
    width: 420,
    height: 296.6
  },
  'A4': {
    width: 210,
    height: 296.6
  },
  'A5': {
    width: 210,
    height: 147.6
  },
  'B3': {
    width: 500,
    height: 352.6
  },
  'B4': {
    width: 250,
    height: 352.6
  },
  'B5': {
    width: 250,
    height: 175.6
  }
});

// 自定义纸张
const paperPopVisible = ref(false);
const paperWidth = ref('220');
const paperHeight = ref('80');

// 缩放
const scaleValue = ref(1);
const scaleMax = ref(5);
const scaleMin = ref(0.5);

// 导入导出 json
const jsonIn = ref('');
const jsonOut = ref('');

// 功能
const curKey = ref('');
const keyList = ref([
  { key: 1, name: '直接打印/api打印' },
  { key: 2, name: '导出PDF文件/流' },
  { key: 3, name: 'ipp打印(需打印机支持)' },
  { key: 4, name: '元素参数操作' },
  { key: 5, name: '模板导入导出' },
  { key: 6, name: '元素获取/更新参数' },
  { key: 7, name: '元素对齐/间距(需先选中)' }
]);

//预览对象
const previewRef = ref(null);
const jsonViewRef = ref(null);

const curPaperType = computed(() => {
  let type = 'other';
  const types = paperTypes.value;
  const { width, height } = curPaper.value;
  for (const key in types) {
    const item = types[key];
    if (item.width === width && item.height === height) {
      type = key;
      break;
    }
  }
  return type;
});

// 自定义纸张
const otherPaper = () => {
  const value = {
    width: paperWidth.value,
    height: paperHeight.value
  };

  paperPopVisible.value = false;
  setPaper('other', value);
};

// 设置纸张
const setPaper = (type, value) => {
  try {
    const types = Object.keys(paperTypes.value);
    if (types.includes(type)) {
      curPaper.value = { type, width: value.width, height: value.height };
      hiprintTemplate.value.setPaper(value.width, value.height);
    } else {
      curPaper.value = { type: 'other', width: value.width, height: value.height };
      hiprintTemplate?.value.setPaper(value.width, value.height);
    }
  } catch (error) {
    ElMessage.error(`操作失败: ${error}`);
  }
};

//  改变缩放 =
const changeScale = (big) => {
  let newScale = scaleValue.value;

  if (big) {
    newScale += 0.1;
    if (newScale > scaleMax.value) newScale = scaleMax.value;
  } else {
    newScale -= 0.1;
    if (newScale < scaleMin.value) newScale = scaleMin.value;
  }

  if (hiprintTemplate.value) {
    // 第二个参数 false: 不保存比例，只用于视图缩放
    hiprintTemplate.value.zoom(newScale);
    scaleValue.value = newScale;
  } else {
    ElMessage.warning('打印模板未初始化');
  }
};

// 打印预览
const preView = () => {
  try {
    // // 测试: 更新拖拽元素类型
    // hiprint.updateElementType('defaultModule.text', (type) => {
    //   type.title = '这是更新后的元素';
    //   return type;
    // });

    // // 测试: 通过 socket 刷新打印机列表
    // hiprint.refreshPrinterList((list) => {
    //   console.log('refreshPrinterList', list);
    // });

    // // 测试: 获取各种网络地址信息
    // const addressTypes = ['ip', 'ipv6', 'mac', 'dns', 'all'];
    // addressTypes.forEach((t) => {
    //   hiprint.getAddress(t, (data) => {
    //     console.log(t, data);
    //   });
    // });

    // // interface 示例
    // hiprint.getAddress(
    //   'interface',
    //   (data) => {
    //     console.log('interface', data);
    //   },
    //   'IPv4',
    //   'eth1'
    // );

    nextTick(() => {
      console.log(' previewRef.value--预览模板实例', hiprintTemplate.value);
      previewRef.value?.show(hiprintTemplate.value, {});
      // 获取打印数据
      // console.log('getPrintData--查看实例',hiprintTemplate.value);
      // const printData = hiprintTemplate.value?.getPrintData();
      // console.log('printData--打印数据', printData);
    });
  } catch (error) {
    ElMessage.error(`打印预览失败: ${error}`);
  }
};

//清空
const clearPaper = () => {
  try {
    hiprintTemplate.value.clear();
  } catch (error) {
    ElMessage.error(`清空失败: ${error}`);
  }
};

// 查看模板json
const viewJson = () => {
  try {
    nextTick(() => {
      jsonViewRef.value?.show();
    });
  } catch (error) {
    ElMessage.error(`打印预览失败: ${error}`);
  }
};

/**
 * 构建左侧可拖拽元素
 * 注意: 可拖拽元素必须在 hiprint.init() 之后调用
 * 而且 必须包含 class="ep-draggable-item" 否则无法拖拽进设计器
 */
const buildLeftElement = () => {
  hiprint.PrintElementTypeManager.buildByHtml($('.ep-draggable-item'));
};
/**
 * 构建设计器
 * 注意: 必须要在 onMounted 中去构建
 * 因为都是把元素挂载到对应容器中, 必须要先找到该容器
 */
const buildDesigner = () => {
  // 初始化 provider
  hiprint.init({
    providers: [defaultElementTypeProvider()],
    // host: 'http://localhost:17521', // 此处输入服务启动后的地址,可以不用填
    token: 'vue-plugin-hiprint' // 用于鉴权的token
  });

  $('#hiprint-printTemplate').empty(); // 先清空, 避免重复构建
  template.value = hiprintTemplate.value = new hiprint.PrintTemplate({
    // template: user_agreement,
    // template: deposit_list_panels,
    // template: in_storage_panels,
    template: wage_statistics_panels,

    // 图片选择功能
    onImageChooseClick: (target) => {
      // 创建一个隐藏的 input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.jpg,.jpeg,.png,.gif,.bmp,.webp';
      input.click();
      input.onchange = function () {
        const file = (this as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.readAsDataURL(file); // 读取文件为 base64
          reader.onloadend = function () {
            // 更新图片元素
            target.refresh(reader.result);
          };
        }
      };

      // 清理 input 元素（防止重复）
      input.remove();
    },
    //字体选择
    fontList: [
      { title: '微软雅黑', value: 'Microsoft YaHei' },
      { title: '黑体', value: 'STHeitiSC-Light' },
      { title: '思源黑体', value: 'SourceHanSansCN-Normal' },
      { title: '王羲之书法体', value: '王羲之书法体' },
      { title: '宋体', value: 'SimSun' },
      { title: '华为楷体', value: 'STKaiti' },
      { title: 'cursive', value: 'cursive' }
    ],

    dataMode: 1, // 1:getJson 其他：getJsonTid 默认1
    history: false, // 是否需要 撤销重做功能
    qtDesigner: true, // 是否开启类似QT Designer的唯一field生成模式
    // 元素参数容器
    settingContainer: '#PrintElementOptionSetting'
  });
  console.log('初始化获取实例-----------', hiprintTemplate.value);
  // 构建 并填充到 容器中
  // 可以先 console.log($("#hiprint-printTemplate")) 看看是否有该 dom
  hiprintTemplate.value.design('#hiprint-printTemplate');
};

/**
 * 浏览器打印
 */

const print = () => {
  // 打印数据，key 对应 元素的 字段名,插入数据
  // 入库单的数据模板数据配置
  // const printData = {
  //   preparedTime: '2025年3月21日',
  //   code: 'ABCDDFFFF',
  //   supplierName: '宇宙有限公司',
  //   wareHouseName: '仓库12111',
  //   table: [
  //     {
  //       'id': '2004463413631254530',
  //       'receiptId': '2004463262590173186',
  //       'seq': 0,
  //       'commodityId': '1998219576304996354',
  //       'commodityName': '1223434343443434',
  //       'commodityCode': '',
  //       'commoditySpecId': '1998219576317579265',
  //       'spec': '规格型',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '3323',
  //       'quantity': 5666,
  //       'price': 40,
  //       'amount': 226640,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': '1998303995275886593',
  //       'purchaseOrderItemId': '1998303995292663810',
  //       'purchaseOrderCode': 'PO2025120900003',
  //       'remark': '657',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413635448834',
  //       'receiptId': '2004463262590173186',
  //       'seq': 1,
  //       'commodityId': '1998219576304996354',
  //       'commodityName': '1223434343443434',
  //       'commodityCode': '',
  //       'commoditySpecId': '1998219576317579265',
  //       'spec': '规格型',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '3323',
  //       'quantity': 5651,
  //       'price': 10,
  //       'amount': 56510,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': '1998303833103122434',
  //       'purchaseOrderItemId': '1998303833128288257',
  //       'purchaseOrderCode': 'PO2025120900002',
  //       'remark': '65',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413639643137',
  //       'receiptId': '2004463262590173186',
  //       'seq': 2,
  //       'commodityId': '2001893569539448833',
  //       'commodityName': '最新产品入库11111',
  //       'commodityCode': 'ewrew222222222',
  //       'commoditySpecId': '2003711179627200513',
  //       'spec': '规格型号',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '\t 计量单位',
  //       'quantity': 656,
  //       'price': 0,
  //       'amount': 0,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': null,
  //       'purchaseOrderItemId': null,
  //       'purchaseOrderCode': null,
  //       'remark': '56',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413643837442',
  //       'receiptId': '2004463262590173186',
  //       'seq': 3,
  //       'commodityId': '2001494759677394945',
  //       'commodityName': '最新测试1',
  //       'commodityCode': '323',
  //       'commoditySpecId': '2001521733514854401',
  //       'spec': '111',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '111',
  //       'quantity': 55,
  //       'price': 550,
  //       'amount': 30250,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': null,
  //       'purchaseOrderItemId': null,
  //       'purchaseOrderCode': null,
  //       'remark': '',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413643837443',
  //       'receiptId': '2004463262590173186',
  //       'seq': 4,
  //       'commodityId': '2001481145126989826',
  //       'commodityName': '测试产品1AAAAAAA',
  //       'commodityCode': '1122',
  //       'commoditySpecId': '2001481145139572737',
  //       'spec': '规格W22221',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '22',
  //       'quantity': 55,
  //       'price': 0,
  //       'amount': 0,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': null,
  //       'purchaseOrderItemId': null,
  //       'purchaseOrderCode': null,
  //       'remark': '556',
  //       'storeQuantity': null
  //     },
  //     {
  //       'commodityName': '合计',
  //       'commodityCode': '',
  //       'spec': '贰万柒仟玖佰元整',
  //       'unit': '',
  //       'quantity': 333,
  //       'price': '',
  //       'amount': 27900.0,
  //       'remark': ''
  //     }
  //   ],
  //   preparedName: '张三'
  // };

  //出库打印配置
  // const printData = {
  //   preparedTime: '2025年3月21日',
  //   code: 'ABCDDFFFF',
  //   supplierName: '宇宙有限公司',
  //   wareHouseName: '仓库12111',
  //   table: [
  //     {
  //       'id': '2004463413631254530',
  //       'receiptId': '2004463262590173186',
  //       'seq': 0,
  //       'commodityId': '1998219576304996354',
  //       'commodityName': '1223434343443434',
  //       'commodityCode': '',
  //       'commoditySpecId': '1998219576317579265',
  //       'spec': '规格型',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '3323',
  //       'quantity': 5666,
  //       'price': 40,
  //       'amount': 226640,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': '1998303995275886593',
  //       'purchaseOrderItemId': '1998303995292663810',
  //       'purchaseOrderCode': 'PO2025120900003',
  //       'remark': '657',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413635448834',
  //       'receiptId': '2004463262590173186',
  //       'seq': 1,
  //       'commodityId': '1998219576304996354',
  //       'commodityName': '1223434343443434',
  //       'commodityCode': '',
  //       'commoditySpecId': '1998219576317579265',
  //       'spec': '规格型',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '3323',
  //       'quantity': 5651,
  //       'price': 10,
  //       'amount': 56510,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': '1998303833103122434',
  //       'purchaseOrderItemId': '1998303833128288257',
  //       'purchaseOrderCode': 'PO2025120900002',
  //       'remark': '65',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413639643137',
  //       'receiptId': '2004463262590173186',
  //       'seq': 2,
  //       'commodityId': '2001893569539448833',
  //       'commodityName': '最新产品入库11111',
  //       'commodityCode': 'ewrew222222222',
  //       'commoditySpecId': '2003711179627200513',
  //       'spec': '规格型号',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '\t 计量单位',
  //       'quantity': 656,
  //       'price': 0,
  //       'amount': 0,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': null,
  //       'purchaseOrderItemId': null,
  //       'purchaseOrderCode': null,
  //       'remark': '56',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413643837442',
  //       'receiptId': '2004463262590173186',
  //       'seq': 3,
  //       'commodityId': '2001494759677394945',
  //       'commodityName': '最新测试1',
  //       'commodityCode': '323',
  //       'commoditySpecId': '2001521733514854401',
  //       'spec': '111',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '111',
  //       'quantity': 55,
  //       'price': 550,
  //       'amount': 30250,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': null,
  //       'purchaseOrderItemId': null,
  //       'purchaseOrderCode': null,
  //       'remark': '',
  //       'storeQuantity': null
  //     },
  //     {
  //       'id': '2004463413643837443',
  //       'receiptId': '2004463262590173186',
  //       'seq': 4,
  //       'commodityId': '2001481145126989826',
  //       'commodityName': '测试产品1AAAAAAA',
  //       'commodityCode': '1122',
  //       'commoditySpecId': '2001481145139572737',
  //       'spec': '规格W22221',
  //       'commodityCategoryId': null,
  //       'categoryName': null,
  //       'unit': '22',
  //       'quantity': 55,
  //       'price': 0,
  //       'amount': 0,
  //       'warehouseId': '2001175612543553537',
  //       'warehouseName': '测试燃气供应站仓库',
  //       'warehousePositionId': '2003359268519669761',
  //       'warehousePositionName': '测试仓库_仓位_1',
  //       'purchaseOrderId': null,
  //       'purchaseOrderItemId': null,
  //       'purchaseOrderCode': null,
  //       'remark': '556',
  //       'storeQuantity': null
  //     }
  //   ],
  //   preparedName: '张三'
  // };

  // 保证金单配置;
  // let printData = {
  //   date: '2025-12-10 16:24:30',
  //   table: [
  //     {
  //       companyName: '付款人/单位',
  //       place_1: '',
  //       idCardNo: '证件号',
  //       mobile: '',
  //       place_2: ''
  //     },
  //     {
  //       companyName: '地址',
  //       place_1: '',
  //       idCardNo: '',
  //       mobile: '电话',
  //       place_2: ''
  //     },
  //     {
  //       companyName: '钢瓶型号',
  //       place_1: 'A B ❤',
  //       idCardNo: '',
  //       mobile: '',
  //       place_2: ''
  //     },
  //     {
  //       companyName: '数量',
  //       place_1: '',
  //       idCardNo: '金额',
  //       mobile: '',
  //       place_2: ''
  //     }
  //   ]
  // };
  // 用户协议配置
  // let printData = {};

  //工资统计模板数据
  const printData = {
    reportName: '工资统计表',
    table: [
      {
        'id': '2021122789209149441',
        'reportId': '2020742139742261249',
        'courierId': '2003640348969549826',
        'courierName': '何测试',
        'positionName': '送气工',
        'deptId': '1995321617692438529',
        'deptName': '测试燃气供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '133.00',
        'workCloseAmount': '133.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '22.00',
        'workSubtotalAmount': '44.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '44.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789209149442',
        'reportId': '2020742139742261249',
        'courierId': '2003640348969549827',
        'courierName': '干测试',
        'positionName': '送气工',
        'deptId': '1995321617692438529',
        'deptName': '测试燃气供应站',
        'orderCylinderAmount': '11.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '11.00',
        'workPrecheckAmount': '0.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '0.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '11.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789196566529',
        'reportId': '2020742139742261249',
        'courierId': '2002975811379437570',
        'courierName': '李测试',
        'positionName': '送气工',
        'deptId': '1995321617692438529',
        'deptName': '测试燃气供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '0.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '0.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '0.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789204955138',
        'reportId': '2020742139742261249',
        'courierId': '1996502609472000002',
        'courierName': '王光胜',
        'positionName': '送气工',
        'deptId': 102,
        'deptName': '秀拓燃气王江泾供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '0.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '0.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '0.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789204955139',
        'reportId': '2020742139742261249',
        'courierId': '1996502716141539330',
        'courierName': '袁志松',
        'positionName': '送气工',
        'deptId': '1985630237375807489',
        'deptName': '秀拓燃气王店供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '0.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '0.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '0.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789196566530',
        'reportId': '2020742139742261249',
        'courierId': 2,
        'courierName': '送气工2号',
        'positionName': '送气工',
        'deptId': '1995321617692438529',
        'deptName': '测试燃气供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '0.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '0.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '0.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789200760834',
        'reportId': '2020742139742261249',
        'courierId': 3,
        'courierName': '送气工3号',
        'positionName': '送气工',
        'deptId': '1995321617692438529',
        'deptName': '测试燃气供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '0.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '0.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '0.00',
        'manualDeductAmount': '0'
      },
      {
        'id': '2021122789192372225',
        'reportId': '2020742139742261249',
        'courierId': 1,
        'courierName': '配送员1',
        'positionName': '送气工',
        'deptId': '1995321617692438529',
        'deptName': '测试燃气供应站',
        'orderCylinderAmount': '0.00',
        'orderAccessoryAmount': '0.00',
        'orderSubtotalAmount': '0.00',
        'workPrecheckAmount': '11.00',
        'workCloseAmount': '0.00',
        'workRecycleAmount': '0.00',
        'workRentalAmount': '0.00',
        'workReturnAmount': '0.00',
        'workSubtotalAmount': '11.00',
        'complaintAttitudeAmount': '0.00',
        'complaintNoUpstairsAmount': '0.00',
        'complaintSlowAmount': '0.00',
        'complaintWrongItemAmount': '0.00',
        'complaintOtherAmount': '0.00',
        'complaintSubtotalAmount': '0.00',
        'totalAmount': '11.00',
        'manualDeductAmount': '0'
      }
    ]
  };

  // 参数配置: 打印时设置 左偏移量，上偏移量
  const options = { leftOffset: -1, topOffset: -1 };
  // 扩展配置
  const ext = {
    callback: () => {
      console.log('浏览器打印窗口已打开');
    }
    // styleHandler: () => {
    // 重写 文本 打印样式
    // return '<style>.hiprint-printElement-text{color:red !important;}</style>';
    // }
  };

  console.log('printData--查看打印数据-222', printData);
  hiprintTemplate.value.print(printData, options, ext);
};
/**
 * 直接打印: 借助客户端,静默打印(无弹窗直接打印)
 * 注意: 需要先连接客户端
 */
const print2 = () => {
  console.log('打印数据--实例-', hiprint);
  console.log('打印数据---静默打印2是否打开', hiprint.hiwebSocket.opened);
  if (hiprint.hiwebSocket.opened) {
    hiprintTemplate.value.print2({});
  } else {
    alert('请先连接客户端(刷新网页), 然后再点击「直接打印」');
  }
};

/**
 * 这里必须要在 onMounted 中去构建 左侧可拖拽元素 或者 设计器
 * 因为都是把元素挂载到对应容器中, 必须要先找到该容器
 */
onMounted(() => {
  buildLeftElement();
  buildDesigner();
});
</script>

<style scoped lang="scss">
/* 区域 */
.left {
  background: white;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  padding: 10px 0;
  box-shadow: 2px 2px 2px 0px rgb(128 0 128 / 20%);
  overflow: auto;
}
.center {
  margin: 0 10px;
  background: white;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  padding: 20px;
  box-shadow: 2px 2px 2px 0px rgb(128 0 128 / 20%);
  overflow: auto;
}
.right {
  background: white;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  padding: 10px 0;
  box-shadow: 2px 2px 2px 0px rgb(128 0 128 / 20%);
  overflow: auto;
}
/* 左侧拖拽元素样式 */
.title {
  font-size: 16px;
  font-weight: 500;
  width: 100%;
  margin: 10px 0 0 24px;
}
.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: white;
  padding: 4px 10px;
  margin: 10px 8px 4px 8px;
  width: 38%;
  min-height: 60px;
  border-radius: 4px;
  box-shadow: 2px 2px 2px 2px rgba(171, 171, 171, 0.2);
}
.item .iconfont {
  font-size: 1.5rem;
}
.item span {
  font-size: 14px;
}

// 默认图片
:deep(.hiprint-printElement-image-content) {
  img {
    content: url('/public/images/profile.jpg');
  }
}
</style>
