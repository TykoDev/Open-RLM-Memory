import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowRight, BrainCircuit, CalendarPlus, Cpu, Database, HardDrive, Network, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { memoryService } from "@/services/memoryService";
import { Wave } from "@/components/Dashboard/Wave";
import { AddMemory } from "@/components/Dashboard/AddMemory";
import { MemoryCard } from "@/components/common/MemoryCard";
import type { MemoryResult, MemoryStats, ServerConfig } from "@/types";

const Activity = lazy(() => import("@/components/Dashboard/Activity"));

export function Dashboard() {
  const [revision, refresh] = useState(0);
  const [stats, setStats] = useState<MemoryStats | null>();
  const [recent, setRecent] = useState<MemoryResult[] | null>();
  const [config, setConfig] = useState<ServerConfig | null>();

  useEffect(() => {
    let active = true;
    memoryService.getStats().then(data => active && setStats(data)).catch(() => active && setStats(null));
    memoryService.list(5).then(data => active && setRecent(data.results)).catch(() => active && setRecent(null));
    memoryService.getConfig().then(data => active && setConfig(data)).catch(() => active && setConfig(null));
    return () => { active = false; };
  }, [revision]);

  const metrics = [
    { label: "Total memories", value: stats?.total_memories, icon: Database, color: "purple" },
    { label: "Added today", value: stats?.entries_today, icon: CalendarPlus, color: "green" },
    { label: "Storage used", value: stats?.storage_size, unit: "MB", icon: HardDrive, color: "blue" },
    { label: "Cache hits", value: stats?.cache_hits_24h, icon: Zap, color: "orange", note: "24h · server" },
  ];

  return <>
    <div className="between heading">
      <div className="title"><h1>Dashboard</h1>
        <span className={stats ? "online" : "offline"}>{stats ? "Connected" : stats === null ? "Offline" : "Connecting"}</span>
      </div>
      <AddMemory onSave={() => refresh(value => value + 1)} />
    </div>
    {stats === null && <div role="alert">Couldn’t load memory statistics. <button onClick={() => refresh(value => value + 1)}>Retry</button></div>}
    <div className="metrics">
      {metrics.map(({ label, value, unit, icon: Icon, color, note }) =>
        <section key={label} className="panel metric">
          <div className={'tile ' + color}><Icon /></div>
          <div><p>{label} {note && <small>{note}</small>}</p><strong>{value?.toLocaleString() ?? "—"}</strong>{unit && <span> {unit}</span>}</div>
        </section>)}
    </div>
    <div className="insights">
      <Suspense fallback={<div className="panel activity" />}><Activity activity={stats?.activity ?? []} /></Suspense>
      <section className="panel models">
        <div className="art"><Wave /><h2>Model configuration</h2></div>
        {config ? <>
          <div className="model"><BrainCircuit /><div><p>Language model</p><b>{config.llm.model}</b><small>{config.llm.base_url}</small></div></div>
          <div className="model"><Network /><div><p>Embedding model</p><b>{config.embedding.model}</b><small>{config.embedding.base_url}</small></div></div>
          <div className="dimensions"><Cpu />{config.embedding.dimensions.toLocaleString()} dimensions</div>
        </> : <p className="empty">{config === null ? "Configuration unavailable" : "Loading…"}</p>}
      </section>
    </div>
    <section className="panel recent">
      <div className="between"><h2>Recent memories</h2><Link to="/memory">View all <ArrowRight /></Link></div>
      {recent?.length ? recent.map(memory => <MemoryCard key={memory.id} memory={memory} />) :
        <p className="empty">{recent === undefined ? "Loading…" : recent === null ? "Couldn’t load recent memories" : "Add a memory to see it here."}</p>}
    </section>
  </>;
}
