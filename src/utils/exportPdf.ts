/**
 * Exports checked F4 official KUA documents to PDF via an isolated hidden print iframe
 * with strict @page { size: 210mm 330mm; margin: 16mm 25mm; } and Times New Roman 12pt.
 * Avoids window.open() so it works cleanly inside embedded iframe previews.
 */
export function exportSelectedDocumentsToPdf(containerEl: HTMLElement | null, filenameTitle: string): void {
  if (!containerEl) return;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  const origin = window.location.origin;

  doc.open();
  doc.write(`<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <base href="${origin}/" />
  <title>${filenameTitle}</title>
  <style>
    @page {
      size: 210mm 330mm;
      margin: 16mm 25mm 16mm 25mm;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: "Times New Roman", Times, serif;
      font-size: 12pt;
      line-height: 1.36;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .f4-print-page {
      width: 100%;
      padding: 0;
      margin: 0;
      page-break-after: always;
      break-after: page;
    }
    .f4-print-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-family: "Times New Roman", Times, serif;
      font-size: 12pt;
    }
    td {
      vertical-align: top;
      padding-top: 1.5pt;
      padding-bottom: 1.5pt;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-left { text-align: left; }
    .text-justify { text-align: justify; }
    .font-bold { font-weight: 700; }
    .italic { font-style: italic; }
    .underline { text-decoration: underline; }
    .uppercase { text-transform: uppercase; }
    .kop-divider {
      border-top: 2.5pt solid #000;
      border-bottom: 0.75pt solid #000;
      height: 4pt;
      margin-top: 4pt;
      margin-bottom: 10pt;
    }
    .materai-box {
      border: 0.75pt solid #000;
      width: 68pt;
      height: 36pt;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 8.5pt;
      line-height: 1.15;
      margin: 4pt 0;
    }
    .header-meta {
      font-size: 10pt;
      line-height: 1.25;
      text-align: right;
    }
    .footnote {
      font-size: 10pt;
      margin-top: 10pt;
    }
  </style>
</head>
<body>
  ${containerEl.innerHTML}
</body>
</html>`);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  };

  // Give images (e.g. Kabupaten Jepara kop emblem) a moment to load
  setTimeout(triggerPrint, 350);
}
