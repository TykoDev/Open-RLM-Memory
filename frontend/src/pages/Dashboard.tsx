import { lazy, Suspense, useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, BrainCircuit, ChevronDown, Network, X } from "lucide-react";
import { Link } from "react-router-dom";
import { memoryService } from "@/services/memoryService";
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
    { label: "Total memories", value: stats?.total_memories },
    { label: "Added today", value: stats?.entries_today },
    { label: "Storage used", value: stats?.storage_size, unit: "MB" },
    { label: "Server cache hits", value: stats?.cache_hits_24h, unit: "/ 24h" },
  ];

  return <>
    <div className="between heading">
      <h1>Dashboard</h1>
      <div className="actions">
        <Dialog.Root>
          <Dialog.Trigger className="connection" title="Model configuration" aria-label="Model configuration">
            <span className={stats ? "online" : "offline"} />
            {stats ? "Connected" : stats === null ? "Offline" : "Connecting"} <ChevronDown />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay" />
            <Dialog.Content className="panel modal" aria-describedby={undefined}>
              <div className="between">
                <Dialog.Title>Model configuration</Dialog.Title>
                <Dialog.Close className="icon" aria-label="Close"><X /></Dialog.Close>
              </div>
              {config ? <>
                <div className="model"><BrainCircuit /><div>
                  <p>Language model</p><b>{config.llm.model}</b><small>{config.llm.base_url}</small>
                </div></div>
                <div className="model"><Network /><div>
                  <p>Embedding model · {config.embedding.dimensions.toLocaleString()} dimensions</p>
                  <b>{config.embedding.model}</b><small>{config.embedding.base_url}</small>
                </div></div>
              </> : <p className="empty">{config === null ? "Configuration unavailable" : "Loading…"}</p>}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <AddMemory onSave={() => refresh(value => value + 1)} />
      </div>
    </div>
    {stats === null && <div role="alert">Couldn’t load memory statistics. <button onClick={() => refresh(value => value + 1)}>Retry</button></div>}
    <dl className="metrics">
      {metrics.map(({ label, value, unit }) =>
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value?.toLocaleString() ?? "—"}{unit && <span> {unit}</span>}</dd>
        </div>)}
    </dl>
    <Suspense fallback={<div className="activity" />}>
      <Activity activity={stats?.activity ?? []} />
    </Suspense>
    <section className="recent">
      <div className="between"><h2>Recent memories</h2><Link to="/memory">View all <ArrowRight /></Link></div>
      {recent?.length ? recent.map(memory => <MemoryCard key={memory.id} memory={memory} />) :
        <p className="empty">{recent === undefined ? "Loading…" : recent === null ? "Couldn’t load recent memories" : "Add a memory to see it here."}</p>}
    </section>
  </>;
}
