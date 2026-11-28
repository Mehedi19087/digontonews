import React from 'react';

function Lines({ count = 2 }) {
  return (
    <div className="loading-lines">
      {Array.from({ length: count }, (_, i) => (
        <div className="loading-block loading-line" key={i} />
      ))}
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="news-card loading-card">
      <div className="loading-block loading-image" />
      <div className="card-copy">
        <Lines />
        <div className="loading-block loading-meta" />
      </div>
    </div>
  );
}

function LoadingStory() {
  return (
    <div className="loading-story">
      <div className="loading-block loading-thumb" />
      <Lines />
    </div>
  );
}

function LoadingLatest() {
  return (
    <aside className="latest">
      <Lines count={1} />
      {Array.from({ length: 5 }, (_, i) => (
        <LoadingStory key={i} />
      ))}
    </aside>
  );
}

export function NewsLoading({ variant = 'home' }) {
  const status = { role: 'status', 'aria-label': 'সংবাদ লোড হচ্ছে', 'aria-busy': true };

  if (variant === 'article') {
    return (
      <main className="wrap article-page news-loading" {...status}>
        <div aria-hidden="true">
          <div className="loading-block loading-meta" />
          <div className="ak-article-layout">
            <article className="ak-article-main">
              <Lines count={2} />
              <div className="loading-block loading-image" />
              <div className="loading-body">
                <Lines count={6} />
              </div>
            </article>
            <LoadingLatest />
          </div>
        </div>
      </main>
    );
  }

  if (variant === 'listing') {
    return (
      <main className="wrap news-loading" {...status}>
        <div aria-hidden="true">
          <div className="ak-breadcrumb-bar">
            <div className="loading-block loading-heading" />
          </div>
          <div className="listing-layout">
            <div className="card-grid">
              {Array.from({ length: 6 }, (_, i) => (
                <LoadingCard key={i} />
              ))}
            </div>
            <LoadingLatest />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap home news-loading" {...status}>
      <div className="ak-main-grid" aria-hidden="true">
        <div className="ak-main-left">
          <div className="ak-lead-row">
            <div className="loading-block loading-image" />
            <div>
              <Lines count={3} />
              <div className="loading-block loading-meta" />
            </div>
          </div>
          <div className="ak-sub-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <LoadingCard key={i} />
            ))}
          </div>
        </div>
        <div className="home-sidebar">
          <LoadingLatest />
        </div>
      </div>
    </main>
  );
}
