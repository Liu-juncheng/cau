// 销货单-表格打印
export default {
  'panels': [
    {
      'index': 0,
      'name': 1,
      'height': 140,
      'width': 220,
      'paperHeader': 0,
      'paperFooter': 396.85039370078744,
      'printElements': [
        {
          'options': {
            'left': 153,
            'top': 7.5,
            'height': 30,
            'width': 312,
            'title': '测试票据打印=标题======',
            'right': 465.33333333333337,
            'bottom': 37.33332316080729,
            'vCenter': 309.33333333333337,
            'hCenter': 22.33332316080729,
            'coordinateSync': false,
            'widthHeightSync': false,
            'fontSize': 19.5,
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
            'left': 42,
            'top': 51,
            'height': 16.5,
            'width': 120,
            'title': '申请日期',
            'field': 'date',
            'testData': '2021-12-21 ',
            'coordinateSync': false,
            'widthHeightSync': false,
            'textAlign': 'center',
            'textContentVerticalAlign': 'middle',
            'qrCodeLevel': 0,
            'right': 161.33331298828125,
            'bottom': 66.99999237060547,
            'vCenter': 101.33331298828125,
            'hCenter': 58.74999237060546
          },
          'printElementType': {
            'title': '文本',
            'type': 'text'
          }
        },
        {
          'options': {
            'left': 55.5,
            'top': 81,
            'height': 168,
            'width': 501,
            'field': 'table',
            'groupFooterFormatter': 'function(t6, e4) {\n                return "";\n              }',
            'groupFieldsFormatter': 'function(type,options,data){ return ["name"] }',
            'qid': 'table',
            'right': 555.8333231608073,
            'bottom': 248.9999974568685,
            'vCenter': 305.3333231608073,
            'hCenter': 164.9999974568685,
            'coordinateSync': false,
            'widthHeightSync': false,
            'columns': [
              [
                {
                  'width': 100,
                  'title': '人员信息',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                },
                {
                  'width': 100,
                  'title': '统计',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1,
                  'tableQRCodeLevel': 0,
                  'tableSummaryTitle': true,
                  'tableSummary': ''
                },
                {
                  'width': 100,
                  'title': '统计2',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 100,
                  'title': '销售统计',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                }
              ],
              [
                {
                  'width': 50,
                  'title': '姓名',
                  'field': 'name',
                  'checked': true,
                  'columnId': 'name',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                },
                {
                  'width': 100,
                  'title': '122',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 100,
                  'title': '33',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 50,
                  'title': '333',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                }
              ],
              [
                {
                  'width': 196.89349112426035,
                  'title': '姓名',
                  'field': 'name',
                  'checked': true,
                  'columnId': 'name',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2,
                  'align': 'left'
                },
                {
                  'width': 71.59763313609467,
                  'title': '434',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 84.61538461538461,
                  'title': '44',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 196.89349112426035,
                  'title': '12323',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                }
              ],
              [
                {
                  'width': 153.3410138248848,
                  'title': '',
                  'field': '',
                  'checked': true,
                  'columnId': '',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                },
                {
                  'width': 111.52073732718893,
                  'title': '22',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 131.79723502304148,
                  'title': '55',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 153.3410138248848,
                  'title': '44',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                }
              ],
              [
                {
                  'width': 81.15261044176708,
                  'title': '合计:',
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 2
                },
                {
                  'width': 118.04016064257027,
                  'title': '',
                  'field': '',
                  'checked': true,
                  'columnId': '',
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1,
                  'tableQRCodeLevel': 0,
                  'tableSummaryTitle': true,
                  'tableSummaryColspan': '0',
                  'tableSummary': 'sum',
                  'tableSummaryAlign': 'center',
                  'tableSummaryNumFormat': '2'
                },
                {
                  'width': 139.5020080321285,
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 81.15261044176708,
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                },
                {
                  'width': 81.15261044176708,
                  'checked': true,
                  'fixed': false,
                  'rowspan': 1,
                  'colspan': 1
                }
              ]
            ]
          },
          'printElementType': {
            'title': '表格',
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
      'paperNumberLeft': 703.5,
      'paperNumberTop': 436.5,
      'paperNumberContinue': true,
      'watermarkOptions': {},
      'panelLayoutOptions': {}
    }
  ]
};
