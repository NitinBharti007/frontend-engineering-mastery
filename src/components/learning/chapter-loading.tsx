function Bar({ width }: { width: string }) {
  return <span className="chapter-skeleton-bar" style={{ width }} />;
}

export function ChapterLoading() {
  return (
    <div className="chapter-skeleton">
      <div className="fem-breadcrumb">
        <span aria-hidden="true">Handbook /</span>
        <span role="status">Loading chapter…</span>
      </div>
      <div className="core-lesson-layout mdx-layout" aria-hidden="true">
        <div className="core-lesson-content">
          <div className="core-page-heading">
            <Bar width="35%" />
            <div className="chapter-skeleton-title">
              <Bar width="88%" />
              <Bar width="56%" />
            </div>
            <div className="chapter-skeleton-lines">
              <Bar width="96%" />
              <Bar width="72%" />
            </div>
            <div className="chapter-skeleton-meta">
              <Bar width="64px" />
            </div>
          </div>
          <div className="chapter-skeleton-mobile">
            <Bar width="42%" />
          </div>
          <div className="fem-mdx">
            {["54%", "43%"].map((width) => (
              <div className="chapter-skeleton-section" key={width}>
                <div className="chapter-skeleton-subheading">
                  <Bar width={width} />
                </div>
                <div className="chapter-skeleton-lines">
                  {["100%", "93%", "97%", "65%"].map((line) => (
                    <Bar key={line} width={line} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="core-toc mdx-toc">
          <div className="mdx-toc-title">On this page</div>
          <div className="chapter-skeleton-toc">
            {["88%", "65%", "94%", "71%", "81%", "55%"].map((width) => (
              <Bar key={width} width={width} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
