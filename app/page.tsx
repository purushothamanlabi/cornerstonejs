import dynamic from 'next/dynamic';

const CornerstoneViewer = dynamic(() => import('@/components/CornerstoneViewer'), {
  ssr: false,
  loading: () => (
    <section className="viewer-frame viewer-frame--loading">
      <p className="status-text">Preparing diagnostic canvas...</p>
    </section>
  ),
});

export default function HomePage() {
  return (
    <main className="page-shell">
      <div className="page-grid">
        <section className="editorial-panel">
          <header className="page-header reveal">
            <p className="eyebrow">Clinical Editorial Viewer</p>
            <h1 className="hero-title">
              A medical viewer should feel precise before you touch the image.
            </h1>
            <p className="page-copy">
              This interface keeps the product surface deliberately narrow: one CT
              stack, one stable diagnostic viewport, and a compact set of annotation
              tools with no extra workflow noise.
            </p>
          </header>

          <div className="insight-grid">
            <article className="insight-card reveal reveal--delay-1">
              <span className="insight-label">Viewer Mode</span>
              <strong>Single-stack review</strong>
              <p>
                The layout prioritizes one large viewport instead of splitting
                attention across secondary panes.
              </p>
            </article>

            <article className="insight-card reveal reveal--delay-2">
              <span className="insight-label">Input Model</span>
              <strong>Mouse-first precision</strong>
              <p>
                Window level, pan, zoom, slice scroll, and ROI tools keep the
                interaction model learnable and direct.
              </p>
            </article>
          </div>

          <aside className="note-panel reveal reveal--delay-4">
            <span className="note-panel__label">Product posture</span>
            <p>
              No auth, no persistence, no reporting workflow. The first experience
              is about reliable image loading, clean visual hierarchy, and a stable
              annotation surface.
            </p>
          </aside>
        </section>

        <section className="viewer-column">
          <CornerstoneViewer />
        </section>
      </div>
    </main>
  );
}
