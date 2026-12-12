import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { MemoryCard } from "./MemoryCard";

test("expands tags and keeps deletion separate from disclosure", () => {
  const remove = vi.fn();
  render(<MemoryCard memory={{
    id: "1", content: "Remember this", type: "knowledge", score: 0,
    tags: ["notes"], created_at: "2026-03-01T10:00:00", metadata: {},
  }} onDelete={remove} />);
  const button = screen.getByRole("button", { name: /Remember this/i });
  expect(screen.queryByText("#notes")).toBeNull();
  fireEvent.click(button);
  expect(screen.getByText("#notes")).toBeVisible();
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Delete memory" }));
  expect(remove).toHaveBeenCalledOnce();
});
