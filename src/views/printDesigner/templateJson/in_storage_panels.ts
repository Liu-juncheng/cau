//入库单模板
export default {
  'panels': [
    {
      'index': 0,
      'name': 1,
      'height': 160,
      'width': 220,
      'paperHeader': 0,
      'paperFooter': 309,
      'printElements': [
        {
          'options': {
            'left': 3,
            'top': 0,
            'height': 24,
            'width': 619.5,
            'title': '秀拓燃气入库单',
            'right': 631.5,
            'bottom': 23.25,
            'vCenter': 321.75,
            'hCenter': 11.25,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 18,
            'letterSpacing': 5.25,
            'textAlign': 'center',
            'textContentVerticalAlign': 'middle',
            'qrCodeLevel': 0
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 394.5,
            'top': 37.5,
            'height': 15,
            'width': 120,
            'title': ' ',
            'right': 516,
            'bottom': 53.25,
            'vCenter': 456,
            'hCenter': 45.75,
            'field': 'code',
            'testData': 'ACBDDSD4343',
            'coordinateSync': false,
            'widthHeightSync': false,
            'qrCodeLevel': 0
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 84,
            'top': 39,
            'height': 15,
            'width': 183,
            'title': ' ',
            'right': 267,
            'bottom': 54,
            'vCenter': 175.5,
            'hCenter': 46.5,
            'field': 'preparedTime',
            'testData': '2025年',
            'coordinateSync': false,
            'widthHeightSync': false,
            'qrCodeLevel': 0
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 42,
            'top': 39,
            'height': 15,
            'width': 45,
            'title': '单据日期',
            'right': 88.5,
            'bottom': 53.25,
            'vCenter': 66,
            'hCenter': 45.75,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'fontWeight': 'bold'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 352.5,
            'top': 40.5,
            'height': 15,
            'width': 48,
            'title': '单据编号',
            'right': 402,
            'bottom': 54,
            'vCenter': 378,
            'hCenter': 46.5,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'fontWeight': 'bold'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 388.5,
            'top': 66,
            'height': 13.5,
            'width': 120,
            'title': ' ',
            'right': 505.5000228881836,
            'bottom': 88.5,
            'vCenter': 445.5000228881836,
            'hCenter': 81.75,
            'field': 'wareHouseName',
            'testData': '配件仓',
            'coordinateSync': false,
            'widthHeightSync': false,
            'qrCodeLevel': 0
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 369,
            'top': 66,
            'height': 12,
            'width': 36,
            'title': '仓库',
            'right': 400.5000228881836,
            'bottom': 87.75,
            'vCenter': 382.5000228881836,
            'hCenter': 81.75,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'fontWeight': 'bold'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 82.5,
            'top': 67.5,
            'height': 13.5,
            'width': 184.5,
            'title': ' ',
            'field': 'supplierName',
            'testData': '宇宙有限公司',
            'coordinateSync': false,
            'widthHeightSync': false,
            'qrCodeLevel': 0,
            'right': 264,
            'bottom': 77.25,
            'vCenter': 171.75,
            'hCenter': 70.5
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 52.5,
            'top': 67.5,
            'height': 13.5,
            'width': 42,
            'title': '供应商',
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'right': 84.75,
            'bottom': 81,
            'vCenter': 63.75,
            'hCenter': 74.25,
            'fontWeight': 'bold'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 19.5,
            'top': 90,
            'height': 42,
            'width': 562.5,
            'right': 581.25,
            'bottom': 129,
            'vCenter': 300,
            'hCenter': 109.5,
            'coordinateSync': false,
            'widthHeightSync': false,
            'textAlign': 'center',
            'field': 'table',
            'rowsColumnsMerge':
              'function (data, col, colIndex, rowIndex, tableData, printData) {\n  const lastIndex = tableData.length - 1;  \n    // 只处理最后一行\n    if (rowIndex === lastIndex) {\n        // 第三列：开始横向合并 2 列\n        if (colIndex === 2) {\n            return [1, 2]; // rowspan=1, colspan=2\n        }\n        // 第四列：被合并掉\n        if (colIndex === 3) {\n            return [0, 0];\n        }\n    }\n    // 其他单元格不变\n    return [1, 1];\n}\n',
            'columns': [
              [
                {
                  'width': 81.58134841300624,
                  'title': '产品品编码',
                  'field': 'commodityCode',
                  'checked': true,
                  'columnId': 'commodityCode',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 82.94069326908998,
                  'title': '产品名称',
                  'field': 'commodityName',
                  'checked': true,
                  'columnId': 'commodityName',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1,
                  'tableQRCodeLevel': 0,
                  'tableSummaryTitle': true,
                  'tableSummary': '',
                  'tableSummaryFormatter': "function(column,fieldPageData,tableData,options){ return '<td>合计</td>'; }"
                },
                {
                  'width': 81.92654620394892,
                  'title': '规格型号',
                  'field': 'spec',
                  'checked': true,
                  'columnId': 'spec',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 50.170097340312445,
                  'title': '单位',
                  'field': 'unit',
                  'checked': true,
                  'columnId': 'unit',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 66.59934816847358,
                  'title': '数量',
                  'field': 'quantity',
                  'checked': true,
                  'columnId': 'quantity',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 73.62985358391603,
                  'title': '单价',
                  'field': 'price',
                  'checked': true,
                  'columnId': 'price',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 73.22485207100594,
                  'title': '金额',
                  'field': 'amount',
                  'checked': true,
                  'columnId': 'amount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 52.42726095024684,
                  'title': '备注',
                  'field': 'remark',
                  'checked': true,
                  'columnId': 'remark',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                }
              ]
            ]
          },
          'printElementType': {
            'title': '空白表格',
            'type': 'table',
            'editable': true,
            'columnDisplayEditable': true,
            'columnDisplayIndexEditable': true,
            'columnTitleEditable': true,
            'columnResizable': true,
            'columnAlignEditable': true,
            'isEnableEditField': true,
            'isEnableContextMenu': true,
            'isEnableInsertRow': true,
            'isEnableDeleteRow': true,
            'isEnableInsertColumn': true,
            'isEnableDeleteColumn': true,
            'isEnableMergeCell': true
          }
        },
        {
          'options': {
            'left': 54,
            'top': 133.5,
            'height': 18,
            'width': 120,
            'title': ' ',
            'right': 176.25,
            'bottom': 150.75,
            'vCenter': 116.25,
            'hCenter': 141.75,
            'field': 'preparedName',
            'testData': '张三',
            'coordinateSync': false,
            'widthHeightSync': false,
            'textAlign': 'left',
            'textContentVerticalAlign': 'middle',
            'qrCodeLevel': 0
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 19.5,
            'top': 138,
            'height': 16.5,
            'width': 34.5,
            'title': '制单人',
            'right': 52.5,
            'bottom': 153.75,
            'vCenter': 35.25,
            'hCenter': 145.5,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'fontWeight': 'bold'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        }
      ],
      'paperNumberLeft': 565.5,
      'paperNumberTop': 148,
      'paperNumberDisabled': true,
      'paperNumberContinue': true,
      'panelPageRule': 'none',
      'watermarkOptions': {
        'content': '',
        'fillStyle': 'rgba(184, 184, 184, 0.3)',
        'fontSize': '14px',
        'rotate': 25,
        'width': 200,
        'height': 200,
        'timestamp': false,
        'format': 'YYYY-MM-DD HH:mm'
      },
      'panelLayoutOptions': {
        'layoutType': 'column',
        'layoutRowGap': 0,
        'layoutColumnGap': 0
      }
    }
  ]
};
