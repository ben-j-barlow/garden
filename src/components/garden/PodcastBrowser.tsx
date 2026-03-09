import { useState, useEffect, useCallback } from 'react';

interface PodcastData {
  title: string;
  type: 'podcast';
  status: 'draft' | 'published';
  themes: string[];
  date: string;
  growth: 'seedling' | 'budding' | 'evergreen';
  host: string;
  artwork?: string;
  link?: string;
  show: string;
  relatedContent: string[];
}

interface Podcast {
  id: string;
  slug: string;
  data: PodcastData;
  body: string;
}

interface Props {
  podcasts: Podcast[];
  allThemes: string[];
  allShows: string[];
}

const GROWTH_LABELS: Record<string, string> = {
  seedling: '🌱 Seedling',
  budding: '🌿 Budding',
  evergreen: '🌲 Evergreen',
};

function simpleMarkdownToHtml(md: string): string {
  return md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`)
    .replace(/\n\n+/g, '</p><p>')
    .replace(/^(?!<[hul])(.+)$/gm, '$1')
    .replace(/^<\/p><p>(<[hul])/gm, '$1')
    .replace(/(<\/[hul][^>]*>)<\/p><p>/gm, '$1')
    .trim();
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function PodcastBrowser({ podcasts, allThemes, allShows }: Props) {
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [selectedShow, setSelectedShow] = useState<string>('');
  const [openPodcast, setOpenPodcast] = useState<Podcast | null>(null);

  // Read URL params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSelectedThemes(params.getAll('theme'));
    setSelectedShow(params.get('show') ?? '');
  }, []);

  // Sync state to URL
  const syncUrl = useCallback((themes: string[], show: string) => {
    const params = new URLSearchParams();
    themes.forEach((t) => params.append('theme', t));
    if (show) params.set('show', show);
    const qs = params.toString();
    history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, []);

  const toggleTheme = (theme: string) => {
    const next = selectedThemes.includes(theme)
      ? selectedThemes.filter((t) => t !== theme)
      : [...selectedThemes, theme];
    setSelectedThemes(next);
    syncUrl(next, selectedShow);
  };

  const setShow = (show: string) => {
    setSelectedShow(show);
    syncUrl(selectedThemes, show);
  };

  const clearAll = () => {
    setSelectedThemes([]);
    setSelectedShow('');
    history.replaceState(null, '', window.location.pathname);
  };

  // Close modal on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPodcast(null);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Filter: AND between theme/show, OR within themes
  const filtered = podcasts.filter((p) => {
    const themeMatch =
      selectedThemes.length === 0 || selectedThemes.every((t) => p.data.themes.includes(t));
    const showMatch = !selectedShow || p.data.show === selectedShow;
    return themeMatch && showMatch;
  });

  const hasFilters = selectedThemes.length > 0 || selectedShow;

  return (
    <>
      <div style={styles.controls}>
        <div style={styles.themeRow}>
          {allThemes.map((theme) => (
            <button
              key={theme}
              onClick={() => toggleTheme(theme)}
              style={{
                ...styles.chip,
                ...(selectedThemes.includes(theme) ? styles.chipActive : {}),
              }}
            >
              {theme}
            </button>
          ))}
        </div>

        <div style={styles.filterBar}>
          <select
            value={selectedShow}
            onChange={(e) => setShow(e.target.value)}
            style={styles.select}
          >
            <option value="">All shows</option>
            {allShows.map((show) => (
              <option key={show} value={show}>{show}</option>
            ))}
          </select>

          {hasFilters && (
            <button onClick={clearAll} style={styles.clearBtn}>
              Clear filters
            </button>
          )}

          <span style={styles.count}>
            {filtered.length} episode{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div style={styles.grid}>
        {filtered.map((p) => (
          <button
            key={p.id}
            onClick={() => setOpenPodcast(p)}
            style={styles.card}
          >
            <div style={styles.cardArtwork}>
              {p.data.artwork ? (
                <img
                  src={p.data.artwork}
                  alt={p.data.show}
                  style={styles.artwork}
                />
              ) : (
                <div style={styles.artworkPlaceholder}>🎙</div>
              )}
            </div>
            <div style={styles.cardBody}>
              <div style={styles.cardMeta}>
                <span style={styles.show}>{p.data.show}</span>
                <span style={styles.growth}>{GROWTH_LABELS[p.data.growth]}</span>
              </div>
              <h3 style={styles.cardTitle}>{p.data.title}</h3>
              <p style={styles.cardHost}>{p.data.host}</p>
              <div style={styles.cardThemes}>
                {p.data.themes.slice(0, 3).map((t) => (
                  <span key={t} style={styles.themeTag}>{t}</span>
                ))}
                {p.data.themes.length > 3 && (
                  <span style={styles.themeTag}>+{p.data.themes.length - 3}</span>
                )}
              </div>
              <p style={styles.cardDate}>{formatDate(p.data.date)}</p>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p style={styles.empty}>No episodes match these filters.</p>
      )}

      {/* Modal */}
      {openPodcast && (
        <div style={styles.backdrop} onClick={() => setOpenPodcast(null)}>
          <div style={styles.drawer} onClick={(e) => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <div style={styles.drawerMeta}>
                {openPodcast.data.artwork && (
                  <img
                    src={openPodcast.data.artwork}
                    alt={openPodcast.data.show}
                    style={styles.drawerArtwork}
                  />
                )}
                <div>
                  <p style={styles.drawerShow}>{openPodcast.data.show}</p>
                  <h2 style={styles.drawerTitle}>{openPodcast.data.title}</h2>
                  <p style={styles.drawerHost}>with {openPodcast.data.host}</p>
                </div>
              </div>
              <button onClick={() => setOpenPodcast(null)} style={styles.closeBtn}>✕</button>
            </div>

            <div style={styles.drawerSubMeta}>
              <span style={styles.growth}>{GROWTH_LABELS[openPodcast.data.growth]}</span>
              <span style={styles.drawerDate}>{formatDate(openPodcast.data.date)}</span>
              {openPodcast.data.link && (
                <a href={openPodcast.data.link} target="_blank" rel="noopener noreferrer" style={styles.listenLink}>
                  Listen →
                </a>
              )}
            </div>

            <div style={styles.drawerThemes}>
              {openPodcast.data.themes.map((t) => (
                <span key={t} style={styles.themeTag}>{t}</span>
              ))}
            </div>

            <div
              style={styles.drawerContent}
              dangerouslySetInnerHTML={{
                __html: `<p>${simpleMarkdownToHtml(openPodcast.body ?? '')}</p>`,
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}

const styles: Record<string, React.CSSProperties> = {
  controls: {
    marginBottom: '2rem',
  },
  themeRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  chip: {
    padding: '0.3rem 0.75rem',
    borderRadius: '999px',
    border: '1px solid #e5e5e2',
    background: '#fff',
    color: '#6b6b68',
    fontSize: '0.8125rem',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.15s',
  },
  chipActive: {
    background: '#2563eb',
    borderColor: '#2563eb',
    color: '#fff',
  },
  filterBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  select: {
    padding: '0.4rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #e5e5e2',
    background: '#fff',
    fontSize: '0.875rem',
    color: '#1a1a18',
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: '#6b6b68',
    fontSize: '0.875rem',
    cursor: 'pointer',
    textDecoration: 'underline',
    fontFamily: 'inherit',
    padding: 0,
  },
  count: {
    color: '#6b6b68',
    fontSize: '0.875rem',
    marginLeft: 'auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1rem',
  },
  card: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem',
    background: '#fff',
    border: '1px solid #e5e5e2',
    borderRadius: '8px',
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    width: '100%',
  },
  cardArtwork: {
    flexShrink: 0,
  },
  artwork: {
    width: '72px',
    height: '72px',
    borderRadius: '6px',
    objectFit: 'cover',
  },
  artworkPlaceholder: {
    width: '72px',
    height: '72px',
    borderRadius: '6px',
    background: '#f0f0ed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  cardMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.25rem',
  },
  show: {
    fontSize: '0.75rem',
    color: '#6b6b68',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  growth: {
    fontSize: '0.75rem',
    color: '#6b6b68',
  },
  cardTitle: {
    fontSize: '0.9375rem',
    fontWeight: 600,
    lineHeight: 1.3,
    marginBottom: '0.25rem',
    color: '#1a1a18',
  },
  cardHost: {
    fontSize: '0.8125rem',
    color: '#6b6b68',
    marginBottom: '0.5rem',
  },
  cardThemes: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.25rem',
    marginBottom: '0.5rem',
  },
  themeTag: {
    fontSize: '0.6875rem',
    padding: '0.15rem 0.5rem',
    background: '#f0f0ed',
    borderRadius: '999px',
    color: '#6b6b68',
    fontWeight: 500,
  },
  cardDate: {
    fontSize: '0.75rem',
    color: '#9b9b98',
  },
  empty: {
    textAlign: 'center',
    color: '#6b6b68',
    padding: '3rem 0',
  },
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.4)',
    zIndex: 100,
    display: 'flex',
    justifyContent: 'flex-end',
  },
  drawer: {
    width: '100%',
    maxWidth: '560px',
    height: '100%',
    background: '#fff',
    overflowY: 'auto',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  drawerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '1rem',
  },
  drawerMeta: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
  },
  drawerArtwork: {
    width: '64px',
    height: '64px',
    borderRadius: '8px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  drawerShow: {
    fontSize: '0.75rem',
    color: '#6b6b68',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '0.25rem',
  },
  drawerTitle: {
    fontSize: '1.125rem',
    fontWeight: 700,
    lineHeight: 1.3,
    color: '#1a1a18',
    marginBottom: '0.25rem',
  },
  drawerHost: {
    fontSize: '0.875rem',
    color: '#6b6b68',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.25rem',
    cursor: 'pointer',
    color: '#6b6b68',
    padding: '0.25rem',
    lineHeight: 1,
    flexShrink: 0,
  },
  drawerSubMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  drawerDate: {
    fontSize: '0.875rem',
    color: '#6b6b68',
  },
  listenLink: {
    fontSize: '0.875rem',
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 600,
  },
  drawerThemes: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.375rem',
  },
  drawerContent: {
    fontSize: '0.9375rem',
    lineHeight: 1.7,
    color: '#1a1a18',
    flex: 1,
  },
};
