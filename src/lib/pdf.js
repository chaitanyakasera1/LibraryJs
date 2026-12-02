// Shared pdf.js setup.
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export function openPdf(data) {
  return pdfjs.getDocument({ data }).promise;
}
