import { useState } from "react";
import { Pencil } from "lucide-react";

type Option = { value: string; label: string };

type Props = {
  label?: string;
  display: React.ReactNode;
  value: string;
  canEdit: boolean;
  isSaving: boolean;
  onSave: (value: string, done: () => void) => void;
  kind?: "text" | "textarea" | "number" | "select";
  options?: Option[];
  maxLength?: number;
  inputMode?: "text" | "numeric" | "tel";
};

const inputClass =
  "w-full rounded-xl border border-ink/20 bg-white p-2.5 text-sm text-ink outline-none focus:border-red";

export default function EditableField({
  label,
  display,
  value,
  canEdit,
  isSaving,
  onSave,
  kind = "text",
  options = [],
  maxLength,
  inputMode,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const startEditing = () => {
    setDraft(value);
    setEditing(true);
  };

  if (!editing) {
    return (
      <div>
        {label && <p className="text-xs text-ink/50">{label}</p>}
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">{display}</div>
          {canEdit && (
            <button
              type="button"
              onClick={startEditing}
              aria-label={`Edit ${label ?? "this detail"}`}
              className="shrink-0 cursor-pointer rounded-full border border-ink/15 bg-white p-1.5 text-ink transition-all hover:scale-95"
            >
              <Pencil size={14} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(draft, () => setEditing(false));
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setEditing(false);
      }}
      className="space-y-2"
    >
      {label && <p className="text-xs text-ink/50">{label}</p>}

      {kind === "textarea" ? (
        <textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={maxLength}
          rows={5}
          className={inputClass}
        />
      ) : kind === "select" ? (
        <select
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className={inputClass}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          autoFocus
          type={kind === "number" ? "number" : "text"}
          min={kind === "number" ? 0 : undefined}
          max={kind === "number" ? 20 : undefined}
          inputMode={inputMode}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={maxLength}
          className={inputClass}
        />
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSaving}
          className="cursor-pointer rounded-xl border-2 border-ink bg-red px-3 py-1.5 text-sm font-medium text-white shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          disabled={isSaving}
          className="cursor-pointer rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-pop transition-all hover:scale-95 hover:shadow-none disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}