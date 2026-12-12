import { useState } from "react";
import { Plus, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { memoryService } from "@/services/memoryService";

export function AddMemory({ onSave }: { onSave: () => void }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  return <Dialog.Root open={open} onOpenChange={value => {
    if (!saving) {
      setOpen(value);
      setError(false);
    }
  }}>
    <Dialog.Trigger className="primary"><Plus />Add memory</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className="panel modal" aria-describedby={undefined}>
        <div className="between"><Dialog.Title>Add memory</Dialog.Title>
          <Dialog.Close className="icon" aria-label="Close" disabled={saving}><X /></Dialog.Close></div>
        <form onSubmit={async event => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const content = String(fields.get("content")).trim();
          if (!content) return;
          setSaving(true);
          try {
            await memoryService.save(content, String(fields.get("type")), String(fields.get("tags")).split(",").map(tag => tag.trim()).filter(Boolean));
            setOpen(false);
            onSave();
          } catch {
            setError(true);
          } finally {
            setSaving(false);
          }
        }}>
          <label>Content<textarea name="content" required maxLength={100000} rows={6} placeholder="What would you like to remember?" /></label>
          <label>Type<select name="type">
            {["knowledge", "event", "code_snippet", "preference", "context", "summary"].map(type =>
              <option key={type} value={type}>{type.replace("_", " ")}</option>)}
          </select></label>
          <label>Tags<input name="tags" placeholder="Separate tags with commas" /></label>
          {error && <p role="alert">Couldn’t save this memory. Please try again.</p>}
          <button className="primary" disabled={saving}>{saving ? "Saving…" : "Save memory"}</button>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
