import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { memoryService } from "@/services/memoryService";
import { AddMemory } from "@/components/Dashboard/AddMemory";
import { MemoryCard } from "@/components/common/MemoryCard";
import type { MemoryResult } from "@/types";

export function MemoryPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const [revision, refresh] = useState(0);
  const [failure, setFailure] = useState(false);
  const [results, setResults] = useState<MemoryResult[] | null>();

  useEffect(() => {
    let active = true;
    memoryService.getTypes().then(data => active && setTypes(data)).catch(() => active && setTypes([]));
    return () => { active = false; };
  }, [revision]);

  useEffect(() => {
    let active = true;
    const timeout = setTimeout(async () => {
      try {
        const response = query.trim()
          ? await memoryService.search(query.trim(), 1000, false, type || undefined)
          : await memoryService.list(1000, 0, type || undefined);
        if (active) setResults(response.results);
      } catch {
        if (active) setResults(null);
      }
    }, query ? 300 : 0);
    return () => { active = false; clearTimeout(timeout); };
  }, [query, type, revision]);

  function reload() {
    setResults(undefined);
    setPage(0);
    refresh(value => value + 1);
  }

  async function remove(id: string) {
    if (!confirm("Permanently delete this memory?")) return;
    try {
      await memoryService.delete(id);
      setFailure(false);
      reload();
    } catch {
      setFailure(true);
    }
  }

  const total = results?.length ?? 0;
  return <>
    <div className="between heading"><h1>Memories</h1><AddMemory onSave={reload} /></div>
    <div className="filters">
      <label><Search /><input type="search" maxLength={1000} aria-label="Search memories" placeholder="Search memories…" value={query}
        onChange={event => { setResults(undefined); setPage(0); setQuery(event.target.value); }} /></label>
      <select aria-label="Filter by type" value={type} onChange={event => {
        setResults(undefined); setPage(0); setType(event.target.value);
      }}>
        <option value="">All types</option>
        {types.map(value => <option value={value} key={value}>{value.replace("_", " ")}</option>)}
      </select>
    </div>
    {failure && <p role="alert">Couldn’t delete this memory. Please try again.</p>}
    <section className="panel recent">
      <div className="between"><h2>{query ? "Search results" : "All memories"}</h2>
        <select aria-label="Page size" value={size} onChange={event => { setPage(0); setSize(Number(event.target.value)); }}>
          {[5, 10, 50].map(n => <option key={n} value={n}>{n} per page</option>)}
        </select>
      </div>
      {results?.length ? <>
        {results.slice(page * size, (page + 1) * size).map(memory =>
          <MemoryCard key={memory.id} memory={memory} onDelete={() => remove(memory.id)} />)}
        <div className="pager">
          <button className="icon" aria-label="Previous page" disabled={!page} onClick={() => setPage(page - 1)}><ChevronLeft /></button>
          {page * size + 1}–{Math.min((page + 1) * size, total)} of {total}
          <button className="icon" aria-label="Next page" disabled={(page + 1) * size >= total} onClick={() => setPage(page + 1)}><ChevronRight /></button>
        </div>
      </> : <p className="empty" role="status">{results === null ?
        <>Couldn’t load memories. <button onClick={reload}>Retry</button></> : results ? "No memories found." : "Loading…"}</p>}
    </section>
  </>;
}
