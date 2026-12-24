import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from './locale.js';
import { Pagination } from './Pagination.jsx';

const EMPTY_ROWS = [];

export default function GridServer({
  View, query, onRequest, loadMode = 'page', pageSize = 50, requestKey, loading, rowNumbers, ...props
}) {
  const { sort, filters, group } = query;
  const { locale, t } = useLocale();
  const size = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 50;
  const infinite = loadMode === 'infinite';
  const source = useMemo(() => ({
    sort,
    filter: Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '')),
    group,
    pageSize: size,
  }), [sort, filters, group, size, infinite, requestKey]);

  const [position, setPosition] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const page = position?.source === source ? position.page : 0;
  const request = useMemo(() => ({ source, page, attempt }), [source, page, attempt]);
  const previous = result?.request.source === source ? result : null;
  const current = previous?.request === request ? previous : null;
  const pending = !current;
  const rows = (infinite ? previous?.rows : current?.rows) ?? EMPTY_ROWS;
  const rowIndices = useMemo(
    () => rowNumbers && group ? new Map(rows.map((row, i) => [row.id, i])) : null,
    [rowNumbers, group, rows],
  );
  const latestRequest = useRef(onRequest);
  latestRequest.current = onRequest;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      // Give StrictMode's setup and cleanup cycle a chance to cancel before fetching.
      await Promise.resolve();
      if (signal.aborted) return;
      try {
        const { rows: incoming, total } = await latestRequest.current({ page, ...source }, signal);
        if (signal.aborted) return;
        if (!Array.isArray(incoming) || !Number.isSafeInteger(total) || total < 0) {
          throw new TypeError('A Grid response must contain rows and a nonnegative integer total.');
        }
        const lastPage = Math.max(0, Math.ceil(total / size) - 1);
        if (!infinite && page > lastPage) {
          setResult({ request, total, rows: EMPTY_ROWS });
          setPosition({ source, page: lastPage });
          return;
        }
        setResult((old) => ({
          request,
          total,
          rows: infinite && page > 0 && old?.request.source === source ? [...old.rows, ...incoming] : incoming,
          ended: incoming.length === 0,
        }));
      } catch {
        if (signal.aborted) return;
        setResult((old) => ({
          request,
          total: old?.request.source === source ? old.total : undefined,
          rows: infinite && old?.request.source === source ? old.rows : EMPTY_ROWS,
          failed: true,
        }));
      }
    }

    load();
    return () => controller.abort();
  }, [request, source, page, size, infinite]);

  const go = (nextPage) => setPosition({ source, page: nextPage });
  const canLoadMore = infinite && !pending && !current.failed && !current.ended
    && (page + 1) * size < current.total;
  const failed = current?.failed;
  const loadMore = canLoadMore && !loading ? () => go(page + 1) : undefined;
  const fetchError = locale === 'id' ? 'Data gagal dimuat.' : 'Could not load data.';
  const retry = locale === 'id' ? 'Coba lagi' : 'Retry';
  const more = locale === 'id' ? 'Muat lebih banyak' : 'Load more';

  return (
    <View {...props} treeColumn={undefined} data={rows} query={query} rowNumbers={rowNumbers}
      loading={loading || (pending && rows.length === 0)}
      server={{
        resetKey: infinite ? source : request,
        rowNumber: (row, index) => (infinite ? 0 : page * size) + (rowIndices?.get(row.id) ?? index) + 1,
        onScroll: loadMore && ((el, rowHeight) => {
          if (el.scrollHeight - el.scrollTop - el.clientHeight <= rowHeight * 2) loadMore();
        }),
        failed,
        footer: (
          <>
            {failed && <div className="dui-grid-foot">
              <span role="alert">{fetchError}</span>{' '}
              <button type="button" className="dui-btn dui-btn-sm" onClick={() => setAttempt((n) => n + 1)}>{retry}</button>
            </div>}
            {infinite ? (
              <div className="dui-grid-foot" hidden={!loadMore && !(pending && rows.length)}>
                {pending ? <span role="status">{t('loadingData')}</span> : loadMore && (
                  <button type="button" className="dui-btn dui-btn-sm" onClick={loadMore}>{more}</button>
                )}
              </div>
            ) : previous?.total != null && (
              <Pagination page={page} pageSize={size} total={previous.total} onChange={go} />
            )}
          </>
        ),
      }}
    />
  );
}
