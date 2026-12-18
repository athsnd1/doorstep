import type { DocumentLink } from "../../types/verification.ts";

type Props = {
  document: DocumentLink;
  onClose: () => void;
};

export default function DocumentViewer({ document, onClose }: Props) {
  const isPdf = document.mimeType === "application/pdf";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-3xl flex-col rounded-2xl bg-cream p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="truncate font-grotesk font-semibold text-ink">
            {document.fileName}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-xl border-2 border-ink bg-white px-3 py-1 text-sm font-medium text-ink shadow-pop"
          >
            Close
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto rounded-xl bg-white">
          {isPdf ? (
            <iframe
              src={document.url}
              title={document.fileName}
              className="h-[70vh] w-full"
            />
          ) : (
            <img
              src={document.url}
              alt={document.fileName}
              className="mx-auto max-h-[70vh] object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}