import { useRef, useState } from "react";
import type {
  DocumentDraft,
  VerificationDocumentType,
} from "../../types/verification";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;

const DOCUMENT_LABELS: Record<VerificationDocumentType, string> = {
  government_id: "Government ID",
  ownership_document: "Ownership document",
  authorization_letter: "Authorization letter",
  business_document: "Business document",
  other: "Other document",
};

type Props = {
  documents: DocumentDraft[];
  onChange: (documents: DocumentDraft[]) => void;
};

export default function DocumentPicker({ documents, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets the same file be picked again later

    let message = "";
    const next = [...documents];

    for (const file of picked) {
      if (next.length >= MAX_FILES) {
        message = `You can upload up to ${MAX_FILES} documents`;
        break;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        message = "Only JPG, PNG and PDF files are allowed";
        continue;
      }
      if (file.size > MAX_SIZE) {
        message = "Each file must be 5 MB or smaller";
        continue;
      }
      next.push({
        id: crypto.randomUUID(),
        file,
        documentType: next.length === 0 ? "government_id" : "other",
      });
    }

    setError(message);
    onChange(next);
  };

  const setType = (id: string, documentType: VerificationDocumentType) => {
    onChange(documents.map((d) => (d.id === id ? { ...d, documentType } : d)));
  };

  const remove = (id: string) => {
    onChange(documents.filter((d) => d.id !== id));
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.pdf"
        onChange={handleFiles}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={documents.length >= MAX_FILES}
        className="rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-medium text-ink shadow-pop disabled:opacity-50"
      >
        Add documents
      </button>
      <p className="mt-2 text-xs text-ink/50">
        JPG, PNG or PDF, up to 5 MB each, maximum {MAX_FILES} files.
      </p>

      {error && <p className="mt-2 text-sm text-red">{error}</p>}

      {documents.length > 0 && (
        <ul className="mt-4 space-y-2">
          {documents.map((doc) => (
            <li key={doc.id} className="rounded-xl bg-cream p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm text-ink">{doc.file.name}</p>
                <button
                  type="button"
                  onClick={() => remove(doc.id)}
                  className="shrink-0 text-sm font-medium text-red"
                >
                  Remove
                </button>
              </div>
              <select
                value={doc.documentType}
                onChange={(e) =>
                  setType(doc.id, e.target.value as VerificationDocumentType)
                }
                className="mt-2 w-full rounded-lg border border-ink/20 bg-white p-2 text-sm text-ink outline-none focus:border-red"
              >
                {Object.entries(DOCUMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}