/**
 * 合同内容格式化工具
 * 提供专业的合同排版转换功能
 */

// HTML 转义函数（防止 XSS）
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * 将纯文本合同模板转换为格式化的 HTML
 * @param text 原始合同文本
 * @param contractData 合同数据（用于变量替换）
 * @param options 配置选项
 * @returns 格式化的 HTML 字符串
 */
export function formatContractToHtml(text: string, contractData: any = {}, options: { fitToA4?: boolean } = {}): string {
  const { fitToA4 = false } = options;
  let content = text;

  // 首先进行变量替换（对值进行 HTML 转义）
  for (const [key, value] of Object.entries(contractData)) {
    const placeholder = `{${key}}`;
    if (value !== undefined && value !== null) {
      content = content.replace(
        new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
        escapeHtml(String(value))
      );
    }
  }

  // 拆分为行进行处理
  const lines = content.split('\n');
  
  // 为 A4 页面优化样式
  const baseStyle = fitToA4 ? 
    'font-family: \'SimSun\', \'宋体\', serif; font-size: 12px; line-height: 1.4; padding: 20px; max-width: 700px; margin: 0 auto;'
    : 'font-family: \'SimSun\', \'宋体\', serif; font-size: 14px; line-height: 1.8; padding: 40px; max-width: 800px; margin: 0 auto;';
  
  let html = `<div class="contract-container" style="${baseStyle}">`;

  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trimEnd();
    
    if (line.trim() === '') {
      continue; // 跳过空行
    }

    // 标题 - "房屋租赁合同"
    if (line.trim() === '房屋租赁合同' || line.trim().includes('租赁合同')) {
      const titleStyle = fitToA4 ?
        'text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px; letter-spacing: 3px;'
        : 'text-align: center; font-size: 24px; font-weight: bold; margin-bottom: 30px; letter-spacing: 4px;';
      html += `<h1 style="${titleStyle}">${escapeHtml(line.trim())}</h1>`;
      continue;
    }

    // 合同编号
    if (line.startsWith('合同编号：') || line.includes('合同编号：')) {
      const numberStyle = fitToA4 ?
        'text-align: right; margin-bottom: 20px; font-size: 11px;'
        : 'text-align: right; margin-bottom: 30px; font-size: 13px;';
      html += `<p style="${numberStyle}">${escapeHtml(line)}</p>`;
      continue;
    }

    // 第一条、第二条...
    if (/^第[一二三四五六七八九十百]+条/.test(line) || /^第\d+条/.test(line)) {
      const sectionStyle = fitToA4 ?
        'font-size: 13px; font-weight: bold; margin-top: 15px; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 3px;'
        : 'font-size: 16px; font-weight: bold; margin-top: 25px; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 5px;';
      html += `<h2 style="${sectionStyle}">${escapeHtml(line)}</h2>`;
      continue;
    }

    // 列表项 - 1、2、3、...
    if (/^\d+、/.test(line)) {
      if (!inList) {
        html += '<div style="margin-left: 2em;">';
        inList = true;
      }
      const listStyle = fitToA4 ?
        'margin-bottom: 5px; text-indent: -2em; padding-left: 2em; font-size: 12px;'
        : 'margin-bottom: 8px; text-indent: -2em; padding-left: 2em;';
      html += `<p style="${listStyle}">${escapeHtml(line)}</p>`;
      continue;
    }

    // 签字部分
    if (line.includes('甲方') && line.includes('乙方') && line.includes('签字')) {
      const signatureStyle = fitToA4 ? 
        'margin-top: 30px; display: flex; justify-content: space-between;'
        : 'margin-top: 50px; display: flex; justify-content: space-between;';
      const signatureLineStyle = fitToA4 ? 
        'margin-top: 20px; border-bottom: 1px solid #000; width: 120px; font-size: 11px;'
        : 'margin-top: 30px; border-bottom: 1px solid #000; width: 150px;';
      const dateStyle = fitToA4 ? 
        'margin-top: 8px; font-size: 11px;'
        : 'margin-top: 10px;';
      
      html += `<div style="${signatureStyle}">
        <div style="text-align: center; font-size: 12px;">
          <p>甲方（签字）：</p>
          <p style="${signatureLineStyle}">&nbsp;</p>
          <p style="${dateStyle}">日期：_________________</p>
        </div>
        <div style="text-align: center; font-size: 12px;">
          <p>乙方（签字）：</p>
          <p style="${signatureLineStyle}">&nbsp;</p>
          <p style="${dateStyle}">日期：_________________</p>
        </div>
      </div>`;
      continue;
    }

    // 普通段落
    if (inList) {
      html += '</div>';
      inList = false;
    }

    const paragraphStyle = fitToA4 ?
      'margin-bottom: 8px; text-indent: 2em; text-align: justify; font-size: 12px;'
      : 'margin-bottom: 15px; text-indent: 2em; text-align: justify;';
    html += `<p style="${paragraphStyle}">${escapeHtml(line)}</p>`;
  }

  // 关闭未完成的列表
  if (inList) {
    html += '</div>';
  }

  html += '</div>';
  return html;
}

/**
 * 合同下载样式 - 用于生成 Word 文档的 HTML
 */
export function formatContractForDownload(text: string, contractData: any = {}): string {
  const htmlContent = formatContractToHtml(text, contractData, { fitToA4: true });
  
  // Word 文档的完整 HTML 包装
  return `
<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>房屋租赁合同</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page {
      size: A4;
      margin: 1.5cm 2cm; /* 减小边距以适应一页 */
    }
    body {
      font-family: "SimSun", "宋体", serif;
      font-size: 12pt; /* 减小字体大小 */
      line-height: 1.4; /* 减小行高 */
    }
    .contract-container {
      max-width: 100%;
    }
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;
}
