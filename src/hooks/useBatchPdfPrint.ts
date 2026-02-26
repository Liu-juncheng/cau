/**
 * 批量打印
 * 后端返回合同内容是 base64
 * 前端把它还原成真正的 PDF
 * 用 pdf-lib库,把所有PDF的页抽出来
 * 拼成一个新的 PDF（多页）
 * 浏览器加载这个 PDF
 * 一次性打印
 */

import { ref } from 'vue';
import { PDFDocument } from 'pdf-lib';

interface PdfItem {
  contractNo: string;
  fileName: string;
  data: string; // base64
}
interface UseBatchPdfPrintOptions {
  getDeposit: Function;
  getAccount: Function;
  getContracts: Function;
  multipleSelection: any;
  modal?: {
    msgWarning?: (msg: string) => void;
    msgError?: (msg: string) => void;
  };
}

export function useBatchPdfPrint(options: UseBatchPdfPrintOptions) {
  const { getDeposit, getAccount, getContracts, multipleSelection, modal } = options;

  const loading = ref(false);

  /* base64 -> Uint8Array */
  const base64ToUint8Array = (base64: string) => {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  };

  /* 合并 base64 PDF */
  const mergeBase64Pdfs = async (pdfList: PdfItem[]): Promise<Blob> => {
    const mergedPdf = await PDFDocument.create();

    for (const item of pdfList) {
      if (!item.data) continue;

      const pdfBytes = base64ToUint8Array(item.data);
      const pdf = await PDFDocument.load(pdfBytes);

      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());

      pages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedBytes = await mergedPdf.save();
    return new Blob([mergedBytes], { type: 'application/pdf' });
  };

  /* iframe 打印 */
  const printBlob = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const iframe = document.createElement('iframe');

    iframe.style.display = 'none';
    iframe.src = url;

    iframe.onload = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      URL.revokeObjectURL(url);
    };

    document.body.appendChild(iframe);
  };

  /* 根据合同号获取 PDF */
  const fetchPdfByContractNo = async (contractNo: string): Promise<PdfItem | null> => {
    const res = await getContracts(contractNo);
    const base64 = res?.data?.data?.data;
    if (!base64) return null;
    return {
      contractNo,
      fileName: res.data.data.fileName,
      data: base64
    };
  };

  /* 批量打印入口 */
  const batchPrint = async (type: 'cash' | 'contract') => {
    loading.value = true;

    try {
      const contractNos: string[] = [];
      for (const client of multipleSelection.value) {
        if (type === 'cash') {
          // 根据客户id获取气瓶保证金单
          const depositRes = await getDeposit({
            customerId: client.id,
            status: 1
          });

          depositRes.rows?.forEach((item: any) => {
            item.contractNo && contractNos.push(item.contractNo);
          });
        } else {
          // 根据客户id获取用户协议
          const accountRes = await getAccount({
            customerId: client.id,
            status: 1
          });
          accountRes.rows?.forEach((item: any) => {
            item.contractNo && contractNos.push(item.contractNo);
          });
        }
      }
      if (!contractNos.length) {
        modal?.msgWarning?.('选中的客户暂无合同可打印');
        return;
      }

      // 去重
      const uniqueNos = [...new Set(contractNos)];
      // 并发获取 PDF
      const pdfResults = await Promise.all(uniqueNos.map((no) => fetchPdfByContractNo(no)));
      console.log('获取的合并的合同数据', pdfResults);
      const pdfList = pdfResults.filter(Boolean) as PdfItem[];
      if (!pdfList.length) {
        modal?.msgWarning?.('选中的客户暂无合同可打印');
        return;
      }
      const blob = await mergeBase64Pdfs(pdfList);
      printBlob(blob);
    } catch (err) {
      console.error('批量打印失败', err);
      modal?.msgError?.('批量打印失败，请稍后重试');
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    batchPrint
  };
}
