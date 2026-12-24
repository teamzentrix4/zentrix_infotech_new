'use client';
export function ListSkeleton({ rows = 3 }) {
  return <div role="status" aria-label="Loading records" className="space-y-3 p-4 animate-pulse">{Array.from({ length: rows }, (_, index) => <div key={index} className="h-12 rounded-xl bg-current opacity-10" />)}<span className="sr-only">Loading records...</span></div>;
}
export default function ListPagination({ pagination, onChange, loading, sizes = [10,20,50,100] }) {
  const { page, totalPages, filteredRecords, pageSize } = pagination;
  if (totalPages <= 1 && pageSize <= sizes[0]) return null;
  return <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm" aria-label="Pagination">
    <span>{filteredRecords} results</span><div className="flex flex-wrap items-center gap-3">
    <label>Show <select aria-label="Records per page" value={pageSize} disabled={loading} onChange={e => onChange({ limit: Number(e.target.value) })}>{[...new Set([pageSize,...sizes])].sort((a,b)=>a-b).map(n=><option key={n} value={n}>{n}</option>)}</select></label>
    <button type="button" disabled={loading || page <= 1} onClick={() => onChange({ page: page - 1 })}>Previous</button>
    <span>Page {page} of {totalPages}</span><button type="button" disabled={loading || page >= totalPages} onClick={() => onChange({ page: page + 1 })}>Next</button></div>
  </div>;
}
