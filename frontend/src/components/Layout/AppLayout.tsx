import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { TopNav } from "./TopNav";

export const AppLayout = () => {
  const [namespace, setNamespace] = useState(() => localStorage.getItem("memory-namespace")?.trim().toLowerCase() || "local");
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === "memory-namespace") setNamespace(event.newValue?.trim().toLowerCase() || "local");
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return <>
    <TopNav namespace={namespace} />
    <main key={namespace}><Outlet /></main>
    <footer>Open RLM Memory by <a href="https://tykotech.eu">TykoTech</a></footer>
  </>;
};
