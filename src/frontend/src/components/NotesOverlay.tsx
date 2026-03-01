import { FileText, Loader2, X } from "lucide-react";
import type React from "react";
import { useClearNotes, useGetNotes } from "../hooks/useQueries";

type Props = {
  onClose: () => void;
};

const NotesOverlay: React.FC<Props> = ({ onClose }) => {
  const { data: notes, isLoading } = useGetNotes();
  const clearNotes = useClearNotes();

  return (
    <div
      className="overlay-backdrop"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className="overlay-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="overlay-header">
          <div className="flex items-center gap-2">
            <FileText size={18} style={{ color: "var(--brand-pink)" }} />
            <span className="overlay-title">My Notes</span>
          </div>
          <button
            type="button"
            className="overlay-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={14} />
          </button>
        </div>

        <div className="overlay-content">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2
                size={24}
                className="animate-spin"
                style={{ color: "var(--brand-red)" }}
              />
            </div>
          ) : !notes || notes.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "32px",
                color: "rgba(255,255,255,0.4)",
                fontSize: "14px",
              }}
            >
              No notes yet. Say "Save note [your note]" to add one.
            </div>
          ) : (
            notes.map((note, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable static list
              <div key={i} className="note-item">
                <span
                  style={{
                    color: "var(--brand-pink)",
                    fontSize: "11px",
                    fontWeight: 700,
                    marginRight: "8px",
                  }}
                >
                  #{i + 1}
                </span>
                {note}
              </div>
            ))
          )}
        </div>

        <div className="overlay-footer">
          {notes && notes.length > 0 && (
            <button
              type="button"
              className="btn-outline"
              onClick={() => clearNotes.mutate()}
              disabled={clearNotes.isPending}
            >
              {clearNotes.isPending ? (
                <Loader2 size={14} className="animate-spin inline mr-1" />
              ) : null}
              Clear All
            </button>
          )}
          <button type="button" className="btn-gradient" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotesOverlay;
