//工资统计模板
export default {
  'panels': [
    {
      'index': 0,
      'name': 1,
      'height': 296.6,
      'width': 210,
      'paperHeader': 0,
      'paperFooter': 572.8087500000001,
      'printElements': [
        {
          'options': {
            'left': 3,
            'top': 0,
            'height': 24,
            'width': 619.5,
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
            'qrCodeLevel': 0,
            'field': 'reportName',
            'testData': '工资统计表',
            'hideTitle': true
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 3,
            'top': 30,
            'height': 165,
            'width': 588,
            'right': 597,
            'bottom': 194.25,
            'vCenter': 303,
            'hCenter': 111.75,
            'coordinateSync': false,
            'widthHeightSync': false,
            'textAlign': 'center',
            'field': 'table',
            'columns': [
              [
                {
                  'width': 57.80064303208371,
                  'title': '姓名',
                  'field': 'courierName',
                  'checked': true,
                  'columnId': 'courierName',
                  'fixed': false,
                  'rowspan': 2,
                  'colspan': 1
                },
                {
                  'width': 100,
                  'title': '订单',
                  'field': 'order',
                  'checked': true,
                  'columnId': 'order',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 3
                },
                {
                  'width': 66.59934816847358,
                  'title': '工单',
                  'field': 'work',
                  'checked': true,
                  'columnId': 'work',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 6
                },
                {
                  'width': 100,
                  'title': '投诉扣款',
                  'field': 'complaint',
                  'checked': true,
                  'columnId': 'complaint',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 6
                },
                {
                  'width': 28.945022241086434,
                  'title': '扣款',
                  'field': 'manualDeductAmount',
                  'checked': true,
                  'columnId': 'manualDeductAmount',
                  'fixed': false,
                  'rowspan': 2,
                  'colspan': 1
                },
                {
                  'width': 32.67081880071537,
                  'title': '合计',
                  'field': 'totalAmount',
                  'checked': true,
                  'columnId': 'totalAmount',
                  'fixed': false,
                  'rowspan': 2,
                  'colspan': 1
                }
              ],
              [
                {
                  'width': 27.242197212508856,
                  'title': '钢瓶订单',
                  'field': 'orderCylinderAmount',
                  'checked': true,
                  'columnId': 'orderCylinderAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 28.305614548890482,
                  'title': '配件订单',
                  'field': 'orderAccessoryAmount',
                  'checked': true,
                  'columnId': 'orderAccessoryAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 29.874467507418856,
                  'title': '小计',
                  'field': 'orderSubtotalAmount',
                  'checked': true,
                  'columnId': 'orderSubtotalAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 33.591679313308155,
                  'title': '开户工单',
                  'field': 'workPrecheckAmount',
                  'checked': true,
                  'columnId': 'workPrecheckAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 32.07838589795304,
                  'title': '退户工单',
                  'field': 'workCloseAmount',
                  'checked': true,
                  'columnId': 'workCloseAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 35.51605799060922,
                  'title': '废瓶回收工单',
                  'field': 'workRecycleAmount',
                  'checked': true,
                  'columnId': 'workRecycleAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 32.30656905047829,
                  'title': '钢瓶租赁工单',
                  'field': 'workRentalAmount',
                  'checked': true,
                  'columnId': 'workRentalAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 31.14995072259719,
                  'title': '钢瓶退瓶工单',
                  'field': 'workReturnAmount',
                  'checked': true,
                  'columnId': 'workReturnAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 31.215869462380407,
                  'title': '小计',
                  'field': 'workSubtotalAmount',
                  'checked': true,
                  'columnId': 'workSubtotalAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 32.63665707034654,
                  'title': '态度不好',
                  'field': 'complaintAttitudeAmount',
                  'checked': true,
                  'columnId': 'complaintAttitudeAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 28.815527717861514,
                  'title': '不上楼',
                  'field': 'complaintNoUpstairsAmount',
                  'checked': true,
                  'columnId': 'complaintNoUpstairsAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 30.193516336080137,
                  'title': '速度慢',
                  'field': 'complaintSlowAmount',
                  'checked': true,
                  'columnId': 'complaintSlowAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 34.91206255901358,
                  'title': '错漏商品/配件',
                  'field': 'complaintWrongItemAmount',
                  'checked': true,
                  'columnId': 'complaintWrongItemAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 30.065429293138422,
                  'title': '其他',
                  'field': 'complaintOtherAmount',
                  'checked': true,
                  'columnId': 'complaintOtherAmount',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 30.67953124352976,
                  'title': '小计',
                  'field': 'complaintSubtotalAmount',
                  'checked': true,
                  'columnId': 'complaintSubtotalAmount',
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
