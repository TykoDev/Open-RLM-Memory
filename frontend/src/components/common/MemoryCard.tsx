import { useState } from "react";
import { BookOpen, Calendar, ChevronDown, CodeXml, FileText, SlidersHorizontal, Trash2 } from "lucide-react";
import type { MemoryResult } from "@/types";

export function MemoryCard({ memory, onDelete }: { memory: MemoryResult; onDelete?: () => void }) {
  const [expanded, toggle] = useState(false);
  const { type, content, created_at, tags } = memory;
  const Icon = type === "event" ? Calendar : type === "knowledge" ? BookOpen : type === "preference" ? SlidersHorizontal : type === "code_snippet" ? CodeXml : FileText;
  const date = new Date(/[Z+]|-\d\d:\d\d$/.test(created_at) ? created_at : created_at + "Z");
  return <article>
    <div className="row">
      <button className="record" aria-expanded={expanded} onClick={() => toggle(!expanded)}>
        <span className={"tile " + type}><Icon /></span>
        <span className="excerpt">{content}</span>
        <span className={"kind " + type}>{type.replace("_", " ")}</span>
        <time title={date.toLocaleString()}>{date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</time>
        <ChevronDown />
      </button>
      {onDelete && <button className="icon danger" onClick={onDelete} aria-label="Delete memory"><Trash2 /></button>}
    </div>
    {expanded && <div className="detail">{content}<p>{tags.map(tag => "#" + tag).join("  ")}</p></div>}
  </article>;
}
