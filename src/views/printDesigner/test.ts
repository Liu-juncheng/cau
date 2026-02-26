//表格的最后一行的合并,注意需要手动添加一行
function (data, col, colIndex, rowIndex, tableData, printData) {
  const lastIndex = tableData.length - 1;  
    // 只处理最后一行
    if (rowIndex === lastIndex) {
        // 第三列：开始横向合并 2 列
        if (colIndex === 2) {
            return [1, 2]; // rowspan=1, colspan=2
        }
        // 第四列：被合并掉
        if (colIndex === 3) {
            return [0, 0];
        }
    }
    // 其他单元格不变
    return [1, 1];
}



//打印设计器里的可视化操作合并单元格，只能处理表头的单元格合并，而表体的单元格合并只能用函数去实现
//正确处理思路（这是核心）
/** 原则（一定要记住）
当 column 自身有 colspan 时：
合并函数必须“主动吃掉”它的虚拟列
否则内容一定会重复。 */
//合并单元格版本1
// function (data, col, colIndex, rowIndex, tableData, printData) {

//   /* ========== 第一行 ========== */
//   if (rowIndex === 0) {
//     // 第2列 + 第3列
//     if (colIndex === 1) {
//       return [1, 2];
//     }

//     // 第3列 + 第4列
//     if (colIndex === 2) {
//       return [1, 0];
//     }

//     // 第4列被合并
//     if (colIndex === 3) {
//       return [0, 0];
//     }
//   }

//   /* ========== 第二行 ========== */
//   if (rowIndex === 1) {

//     // 从第1列后全部合并（1 + 2 + 3）
//     if (colIndex === 1) {
//       return [1, 4];
//     }

//     // 被合并的列隐藏
//     if (colIndex > 1) {
//       return [0, 0];
//     }
//   }

//   /* ========== 第三行 ========== */
//   if (rowIndex === 2) {

//     // 第3列 + 第4列
//     if (colIndex === 2) {
//       return [1, 2];
//     }

//     // 第4列被合并
//     if (colIndex === 3) {
//       return [0, 0];
//     }
//   }

//   // 其他情况不合并
//   return [1, 1];
// }



//隐藏表头的处理，再进行合并单元格方法
function (data, col, colIndex, rowIndex, tableData, printData) {

  /* ========== 第一行 ========== */
  if (rowIndex === 0) {

    // 第4列 + 第5列
    if (colIndex === 3) {
      return [1, 2];
    }

    if (colIndex === 4) {
      return [0, 0];
    }
  }

  /* ========== 第二行 ========== */
  if (rowIndex === 1) {

    // 第2列 + 第3列
    if (colIndex === 1) {
      return [1, 2];
    }

    if (colIndex === 2) {
      return [0, 0];
    }
  }

  /* ========== 第三行 ========== */
  if (rowIndex === 2) {

    // 从第2列开始全部合并（1~4）
    if (colIndex === 1) {
      return [1, 4];
    }

    if (colIndex > 1) {
      return [0, 0];
    }
  }

  /* ========== 第四行 ========== */
  if (rowIndex === 3) {

    // 第4列 + 第5列
    if (colIndex === 3) {
      return [1, 2];
    }

    if (colIndex === 4) {
      return [0, 0];
    }
  }

  // 其他情况不合并
  return [1, 1];
}


// 格式化文本字段：值; 
function(title, value, options, templateData, target) {
    console.log("标题---title", title)
    console.log("值---value", value)
    
    // 直接返回格式化后的组合结果
   return `<span style="color: red !important;">${value}</span>`
}

//打印设计器的一些记录:
//1,选择图片,转为base64后,如果是绑了字段，就需要要给他赋值，用数据驱动，要么就是不绑字段(去掉绑定的字段,直接选取图片)，直接base64.