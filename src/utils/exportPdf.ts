import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

const F4_WIDTH_MM = 210;
const F4_HEIGHT_MM = 330;

function sanitizePdfFilename(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/[^a-zA-Z0-9\s_-]+/g, ' ')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 120);
  return `${cleaned || 'Berkas_Nikah_KUA_Batealit'}.pdf`;
}

async function waitForImagesLoaded(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll('img'));
  if (images.length === 0) return;

  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const timer = window.setTimeout(resolve, 3500);
          const done = () => {
            window.clearTimeout(timer);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        }),
    ),
  );
}

/**
 * Generates and directly downloads an F4 (210mm x 330mm) PDF file matching the
 * rendered F4 preview pages 1:1. Works reliably inside embedded iframes and across
 * desktop/mobile browsers without relying on window.open() or blocked print dialogs.
 */
export async function exportSelectedDocumentsToPdf(
  containerEl: HTMLElement | null,
  filenameTitle: string,
): Promise<void> {
  if (!containerEl) {
    throw new Error('Kontainer dokumen pratinjau tidak ditemukan.');
  }

  const pageNodes = Array.from(
    containerEl.querySelectorAll<HTMLElement>('.f4-paper'),
  );
  if (pageNodes.length === 0) {
    throw new Error('Tidak ada dokumen yang dipilih untuk diunduh sebagai PDF.');
  }

  // Mount an offscreen visible-layout staging host so display:none parent does not collapse geometry
  const stage = document.createElement('div');
  stage.setAttribute('aria-hidden', 'true');
  stage.style.position = 'fixed';
  stage.style.left = '-100000px';
  stage.style.top = '0';
  stage.style.width = `${F4_WIDTH_MM}mm`;
  stage.style.backgroundColor = '#ffffff';
  stage.style.pointerEvents = 'none';
  stage.style.zIndex = '-1';
  document.body.appendChild(stage);

  try {
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      await document.fonts.ready;
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [F4_WIDTH_MM, F4_HEIGHT_MM],
      compress: true,
    });

    for (let i = 0; i < pageNodes.length; i += 1) {
      stage.innerHTML = '';
      const clone = pageNodes[i].cloneNode(true) as HTMLElement;
      clone.style.width = `${F4_WIDTH_MM}mm`;
      clone.style.minHeight = `${F4_HEIGHT_MM}mm`;
      clone.style.margin = '0';
      clone.style.boxShadow = 'none';
      clone.style.border = 'none';
      clone.style.backgroundColor = '#ffffff';
      clone.style.color = '#000000';
      clone.style.transform = 'none';
      stage.appendChild(clone);

      await waitForImagesLoaded(clone);

      // Give browser a single paint frame for exact table/image layout
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: clone.scrollWidth,
        height: clone.scrollHeight,
        windowWidth: clone.scrollWidth,
        windowHeight: clone.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      const renderedHeightMm = (canvas.height * F4_WIDTH_MM) / canvas.width;

      if (i > 0) {
        pdf.addPage([F4_WIDTH_MM, F4_HEIGHT_MM], 'portrait');
      }

      if (renderedHeightMm <= F4_HEIGHT_MM + 0.5) {
        pdf.addImage(
          imgData,
          'JPEG',
          0,
          0,
          F4_WIDTH_MM,
          Math.min(renderedHeightMm, F4_HEIGHT_MM),
          undefined,
          'FAST',
        );
      } else {
        // Proportionally fit slight overflow cleanly on 1 F4 sheet so signatures never get clipped
        const fitScale = F4_HEIGHT_MM / renderedHeightMm;
        const fitWidth = F4_WIDTH_MM * fitScale;
        const offsetX = (F4_WIDTH_MM - fitWidth) / 2;
        pdf.addImage(
          imgData,
          'JPEG',
          offsetX,
          0,
          fitWidth,
          F4_HEIGHT_MM,
          undefined,
          'FAST',
        );
      }
    }

    pdf.save(sanitizePdfFilename(filenameTitle));
  } finally {
    if (stage.parentNode) {
      stage.parentNode.removeChild(stage);
    }
  }
}
