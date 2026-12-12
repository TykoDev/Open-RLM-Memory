import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Box, ChevronDown, Database, LayoutDashboard, Moon, Sun } from "lucide-react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { memoryService } from "@/services/memoryService";
import { getStoredTheme, setStoredTheme } from "@/lib/theme";

export function TopNav({ namespace }: { namespace: string }) {
  const [theme, setTheme] = useState(getStoredTheme);
  const [names, setNames] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const memory = useLocation().pathname === "/memory";

  async function load(open: boolean) {
    if (!open) return;
    setStatus("Loading…");
    try {
      setNames(await memoryService.getNamespaces());
      setStatus("");
    } catch {
      setStatus("Namespaces unavailable");
    }
  }

  return <header className="top">
    <div className="bar">
      <Link to="/" className="brand"><img width="34" src="/logo.svg" alt="" />Open RLM Memory</Link>
      <nav>
        <Link aria-current={!memory ? "page" : undefined} to="/dashboard"><LayoutDashboard />Dashboard</Link>
        <Link aria-current={memory ? "page" : undefined} to="/memory"><Database />Memories</Link>
      </nav>
      <div className="actions">
        <button className="icon" aria-label="Toggle dark mode" aria-pressed={theme === "dark"} onClick={() => {
          const next = theme === "light" ? "dark" : "light";
          setStoredTheme(next);
          setTheme(next);
        }}>{theme === "light" ? <Moon /> : <Sun />}</button>
        <Menu.Root onOpenChange={load}>
          <Menu.Trigger className="secondary" title="Switch namespace"><Box /><span>{namespace}</span><ChevronDown /></Menu.Trigger>
          <Menu.Portal>
            <Menu.Content align="end" sideOffset={8} className="panel menu">
              <Menu.Label>{status || "Switch namespace"}</Menu.Label>
              {!status && [...new Set([namespace, ...names])].map(name =>
                <Menu.Item key={name} onSelect={() => {
                  localStorage.setItem("memory-namespace", name);
                  window.dispatchEvent(new StorageEvent("storage", { key: "memory-namespace", newValue: name }));
                }}>{name}</Menu.Item>)}
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      </div>
    </div>
  </header>;
}
