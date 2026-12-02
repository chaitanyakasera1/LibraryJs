// Renders page 1 of a PDF to a small image to use as the book cover.
import { openPdf } from './pdf.js';

export async function makeCover(file, width = 240) {
  try {
    const pdf = await openPdf(new Uint8Array(await file.arrayBuffer()));
    const page = await pdf.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    const url = canvas.toDataURL('image/jpeg', 0.8);
    pdf.destroy();
    return url;
  } catch (err) {
    console.warn('Could not render cover', err);
    return null; // shelf falls back to a coloured spine
  }
}
