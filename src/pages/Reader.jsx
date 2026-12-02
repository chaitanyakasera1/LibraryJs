import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBook } from '../lib/books.js';
import { openPdf } from '../lib/pdf.js';

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

// One page: a placeholder at the right size that renders itself
// only when scrolled near the screen, so big PDFs stay fast.
function Page({ pdf, number, scale, baseSize, onVisible }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const [near, setNear] = useState(number <= 2);

  useEffect(() => {
    const el = wrap.current;
    const nearObs = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px' });
    const visObs = new IntersectionObserver(([e]) => e.isIntersecting && onVisible(number), { threshold: 0.5 });
    nearObs.observe(el);
    visObs.observe(el);
    return () => { nearObs.disconnect(); visObs.disconnect(); };
  }, [number, onVisible]);

  useEffect(() => {
    if (!near) return;
    let task;
    let cancelled = false;
    pdf.getPage(number).then((page) => {
      if (cancelled) return;
      const ratio = window.devicePixelRatio || 1;
      const viewport = page.getViewport({ scale: scale * ratio });
      const c = canvas.current;
      c.width = viewport.width;
      c.height = viewport.height;
      task = page.render({ canvasContext: c.getContext('2d'), viewport });
      task.promise.catch(() => {});
    });
    return () => { cancelled = true; task?.cancel(); };
  }, [pdf, number, scale, near]);

  return (
    <div
      ref={wrap}
      className="pdf-page"
      data-page={number}
      style={{ width: baseSize.width * scale, height: baseSize.height * scale }}
    >
      <canvas ref={canvas} />
    </div>
  );
}

export default function Reader() {
  const { id } = useParams();
  const scroller = useRef(null);
  const [book, setBook] = useState(null);
  const [pdf, setPdf] = useState(null);
  const [baseSize, setBaseSize] = useState(null);
  const [zoom, setZoom] = useState(2); // index into ZOOMS (100%)
  const [current, setCurrent] = useState(1);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let doc;
    (async () => {
      const b = await getBook(id);
      if (!b) return setStatus('missing');
      setBook(b);
      try {
        doc = await openPdf(new Uint8Array(await b.file.arrayBuffer()));
        const first = await doc.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        setBaseSize({ width: vp.width, height: vp.height });
        // Fit width on small screens.
        const avail = (scroller.current?.clientWidth || window.innerWidth) - 32;
        if (vp.width > avail) {
          const fit = ZOOMS.findLastIndex((z) => vp.width * z <= avail);
          setZoom(Math.max(0, fit));
        }
        setPdf(doc);
        setStatus('ready');
      } catch (err) {
        console.error(err);
        setStatus('error');
      }
    })();
    return () => doc?.destroy();
  }, [id]);

  const goTo = useCallback((n) => {
    const el = scroller.current?.querySelector(`[data-page="${n}"]`);
    el?.scrollIntoView({ block: 'start' });
  }, []);

  // Remember where you stopped reading and return there next time.
  useEffect(() => {
    if (status !== 'ready') return;
    const saved = Number(localStorage.getItem(`library.page.${id}`)) || 1;
    if (saved > 1) setTimeout(() => goTo(saved), 50);
  }, [status, id, goTo]);

  const onVisible = useCallback((n) => {
    setCurrent(n);
    localStorage.setItem(`library.page.${id}`, String(n));
  }, [id]);

  // Keep the current page in view when zooming.
  const changeZoom = (delta) => {
    const page = current;
    setZoom((z) => Math.min(ZOOMS.length - 1, Math.max(0, z + delta)));
    setTimeout(() => goTo(page), 0);
  };

  const scale = ZOOMS[zoom];
  const total = pdf?.numPages || 0;

  return (
    <div className="reader">
      <header className="topbar">
        <Link to="/" className="btn">← Shelf</Link>
        <div className="reader-title">{book?.title}</div>
        <div className="reader-tools">
          <button className="btn" onClick={() => goTo(Math.max(1, current - 1))} disabled={current <= 1}>‹</button>
          <span className="page-count">
            <input
              type="number"
              min={1}
              max={total}
              value={current}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (n >= 1 && n <= total) goTo(n);
              }}
            />
            / {total}
          </span>
          <button className="btn" onClick={() => goTo(Math.min(total, current + 1))} disabled={current >= total}>›</button>
          <button className="btn" onClick={() => changeZoom(-1)} disabled={zoom === 0}>−</button>
          <span className="zoom">{Math.round(scale * 100)}%</span>
          <button className="btn" onClick={() => changeZoom(1)} disabled={zoom === ZOOMS.length - 1}>+</button>
        </div>
      </header>

      <div className="pdf-scroll" ref={scroller}>
        {status === 'loading' && <p className="reader-msg">Opening…</p>}
        {status === 'missing' && <p className="reader-msg">This book isn’t on your shelf anymore.</p>}
        {status === 'error' && <p className="reader-msg">This PDF couldn’t be opened.</p>}
        {status === 'ready' &&
          Array.from({ length: total }, (_, i) => (
            <Page key={i} pdf={pdf} number={i + 1} scale={scale} baseSize={baseSize} onVisible={onVisible} />
          ))}
      </div>
    </div>
  );
}
