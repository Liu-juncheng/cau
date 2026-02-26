//出库单模板
export default {
  'panels': [
    {
      'index': 0,
      'name': 1,
      'height': 160,
      'width': 260,
      'paperHeader': 0,
      'paperFooter': 307.5,
      'printElements': [
        {
          'options': {
            'left': 3,
            'top': 0,
            'height': 24,
            'width': 619.5,
            'title': '嘉兴市秀拓燃气有限公司出库单',
            'right': 623.25,
            'bottom': 24,
            'vCenter': 313.5,
            'hCenter': 12,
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
            'left': 331.5,
            'top': 37.5,
            'height': 15,
            'width': 120,
            'title': ' ',
            'right': 464.25,
            'bottom': 48,
            'vCenter': 404.25,
            'hCenter': 40.5,
            'field': 'client',
            'testData': '王大锤',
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
            'width': 139.5,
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
            'left': 309,
            'top': 39,
            'height': 13.5,
            'width': 24,
            'title': '客户',
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontSize': 10.5,
            'fontWeight': 'bold',
            'qrCodeLevel': 0,
            'right': 333,
            'bottom': 52.5,
            'vCenter': 321,
            'hCenter': 45.75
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
            'left': 472.5,
            'top': 61.5,
            'height': 16.5,
            'width': 48,
            'title': '单据编号',
            'right': 520.5,
            'bottom': 76.5,
            'vCenter': 496.5,
            'hCenter': 68.25,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'fontWeight': 'bold',
            'textContentVerticalAlign': 'middle'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 514.5,
            'top': 61.5,
            'height': 16.5,
            'width': 111,
            'title': ' ',
            'right': 625.5,
            'bottom': 77.25,
            'vCenter': 570,
            'hCenter': 69,
            'field': 'code',
            'testData': 'ACBDDSD4343',
            'coordinateSync': false,
            'widthHeightSync': false,
            'qrCodeLevel': 0,
            'textAlign': 'left',
            'textContentVerticalAlign': 'middle'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 309,
            'top': 64.5,
            'height': 9.75,
            'width': 37.5,
            'title': '送货人',
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontSize': 10.5,
            'fontWeight': 'bold',
            'qrCodeLevel': 0,
            'right': 344.25,
            'bottom': 73.5,
            'vCenter': 325.5,
            'hCenter': 68.625
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 82.5,
            'top': 64.5,
            'height': 13.5,
            'width': 138,
            'title': ' ',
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
            'left': 42,
            'top': 64.5,
            'height': 13.5,
            'width': 55.5,
            'title': '销售经理：',
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'right': 90,
            'bottom': 78,
            'vCenter': 67.5,
            'hCenter': 71.25,
            'fontWeight': 'bold'
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 340.5,
            'top': 64.5,
            'height': 9.75,
            'width': 120,
            'title': ' ',
            'right': 460.5,
            'bottom': 73.5,
            'vCenter': 400.5,
            'hCenter': 68.625,
            'field': 'deliveryeMan',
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
            'left': 27,
            'top': 88.5,
            'height': 37.5,
            'width': 562.5,
            'right': 589.5,
            'bottom': 126,
            'vCenter': 308.25,
            'hCenter': 107.25,
            'coordinateSync': false,
            'widthHeightSync': false,
            'textAlign': 'center',
            'field': 'table',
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
                  'tableSummary': 'sum',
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
                  'colspan': 1,
                  'tableQRCodeLevel': 0,
                  'tableSummaryTitle': true,
                  'tableSummary': 'sum'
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
                  'colspan': 1,
                  'tableQRCodeLevel': 0,
                  'tableSummaryTitle': true,
                  'tableSummary': 'sum'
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
            'height': 19.5,
            'width': 120,
            'title': ' ',
            'right': 173.25,
            'bottom': 155.25,
            'vCenter': 113.25,
            'hCenter': 145.5,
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
            'left': 421.5,
            'top': 135,
            'height': 15,
            'width': 63,
            'title': '客户签字：',
            'right': 541.5,
            'bottom': 150,
            'vCenter': 481.5,
            'hCenter': 142.5,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontSize': 10.5,
            'fontWeight': 'bold',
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
            'top': 135,
            'height': 16.5,
            'width': 34.5,
            'title': '制单人',
            'right': 54,
            'bottom': 150.75,
            'vCenter': 36.75,
            'hCenter': 142.5,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontFamily': 'STHeitiSC-Light',
            'fontSize': 10.5,
            'qrCodeLevel': 0,
            'fontWeight': 'bold',
            'textContentVerticalAlign': 'middle'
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
