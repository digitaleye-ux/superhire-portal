import { useState, useRef, useEffect } from "react";
import type { CandidateDetail, CandidateNote } from "@/proto/candidate-panel/data";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import { MoreVerticalIcon } from "@/components/shared/Icon";
import {
  useRecruiterNotes,
  PlusMiniIcon,
  PencilMiniIcon,
  TrashMiniIcon,
} from "./useRecruiterNotes";
import s from "./RecruiterNotes.module.css";

export interface NotesPrivateScratchpadProps {
  detail: CandidateDetail;
  title?: string;
  description?: string;
  emptyText?: string;
  placeholder?: string;
  /** Optional controlled notes array (overrides internal recruiter notes state). */
  notes?: CandidateNote[];
  onAddNote?: (text: string) => void;
  onUpdateNote?: (noteId: string, text: string) => void;
  onDeleteNote?: (noteId: string) => void;
}

/**
 * Private Notes Scratchpad (used for Recruiter notes and Employer hiring team notes)
 *
 * Hierarchy:
 *   1. Header: Section title (16px semibold) + "Add note" trigger + privacy subtitle
 *   2. Saved notes list: Crisp editorial entries with purple left accent, timestamp, and kebab menu (⋮)
 *   3. "Add note" button: Clean trigger that opens the interactive composer on demand
 */
export function NotesPrivateScratchpad({
  detail,
  title = "Recruiter notes",
  description = "Notes are private and won’t be shared with the employer.",
  emptyText = "No private notes yet. Record preferences, availability, compensation flexibility, or follow-up reminders.",
  placeholder = "Add a note (e.g., available after 5 PM, evaluating another offer)…",
  notes: controlledNotes,
  onAddNote: externalAddNote,
  onUpdateNote: externalUpdateNote,
  onDeleteNote: externalDeleteNote,
}: NotesPrivateScratchpadProps) {
  const internal = useRecruiterNotes(detail);
  const isControlled = controlledNotes !== undefined;
  const [controlledDraft, setControlledDraft] = useState("");
  const [controlledEditingId, setControlledEditingId] = useState<string | null>(null);
  const [controlledEditText, setControlledEditText] = useState("");

  const notes = isControlled ? controlledNotes : internal.notes;
  const draftText = isControlled ? controlledDraft : internal.draftText;
  const setDraftText = isControlled ? setControlledDraft : internal.setDraftText;
  const editingId = isControlled ? controlledEditingId : internal.editingId;
  const editText = isControlled ? controlledEditText : internal.editText;
  const setEditText = isControlled ? setControlledEditText : internal.setEditText;

  const handleAddNote = () => {
    if (isControlled) {
      const trimmed = controlledDraft.trim();
      if (!trimmed) return;
      externalAddNote?.(trimmed);
      setControlledDraft("");
    } else {
      internal.handleAddNote();
    }
  };

  const startEditing = (note: CandidateNote) => {
    if (isControlled) {
      setControlledEditingId(note.id);
      setControlledEditText(note.text);
    } else {
      internal.startEditing(note);
    }
  };

  const cancelEditing = () => {
    if (isControlled) {
      setControlledEditingId(null);
      setControlledEditText("");
    } else {
      internal.cancelEditing();
    }
  };

  const handleSaveEdit = (id: string) => {
    if (isControlled) {
      const trimmed = controlledEditText.trim();
      if (!trimmed) return;
      externalUpdateNote?.(id, trimmed);
      setControlledEditingId(null);
      setControlledEditText("");
    } else {
      internal.handleSaveEdit(id);
    }
  };

  const handleDeleteNote = (id: string) => {
    if (isControlled) {
      externalDeleteNote?.(id);
    } else {
      internal.handleDeleteNote(id);
    }
  };

  const [isAdding, setIsAdding] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  // Focus textarea when composer opens
  useEffect(() => {
    if (isAdding && composerRef.current) {
      composerRef.current.focus();
    }
  }, [isAdding]);

  // Close kebab menu when clicking outside or pressing Escape
  useEffect(() => {
    if (!openMenuId) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenuId(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  return (
    <div className={s.sectionWrap}>
      {/* Header */}
      <div className={s.header}>
        <div className={s.headerRow}>
          <h3 className={s.sectionTitle}>{title}</h3>

          {!isAdding && (
            <LinkButton
              variant="brand"
              size="md"
              leadingIcon={<PlusMiniIcon />}
              onClick={() => setIsAdding(true)}
            >
              Add note
            </LinkButton>
          )}
        </div>

        <p className={s.headerDescription}>{description}</p>
      </div>

      {/* Interactive composer on demand */}
      {isAdding && (
        <form
          className={s.quickCaptureBox}
          onSubmit={(e) => {
            e.preventDefault();
            if (!draftText.trim()) return;
            handleAddNote();
            setIsAdding(false);
          }}
        >
          <textarea
            ref={composerRef}
            className={`${s.quickInput} ${s.quickInputExpanded}`}
            aria-label={`Add a private note for ${detail.name}`}
            placeholder={placeholder}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                if (draftText.trim()) {
                  handleAddNote();
                  setIsAdding(false);
                }
              } else if (e.key === "Escape") {
                e.preventDefault();
                setDraftText("");
                setIsAdding(false);
              }
            }}
            spellCheck={false}
            autoFocus
          />
          <div className={s.composerFooter}>
            <div className={s.composerActions}>
              <button
                type="button"
                className={s.btnCancel}
                onClick={() => {
                  setDraftText("");
                  setIsAdding(false);
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={s.btnPrimary}
                disabled={!draftText.trim()}
              >
                Add note
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Saved Notes: Rendered as distinct cards with top-right kebab action menu */}
      {notes.length > 0 ? (
        <ul className={s.savedNotesList} aria-label={`${title} list`}>
          {notes.map((note) => {
            const isEditing = editingId === note.id;
            const isMenuOpen = openMenuId === note.id;

            return (
              <li key={note.id} className={s.savedNoteCard}>
                {isEditing ? (
                  <form
                    className={s.composerForm}
                    style={{ marginTop: 0 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSaveEdit(note.id);
                    }}
                  >
                    <textarea
                      className={s.textarea}
                      aria-label="Edit recruiter note"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                          e.preventDefault();
                          handleSaveEdit(note.id);
                        } else if (e.key === "Escape") {
                          cancelEditing();
                        }
                      }}
                      spellCheck={false}
                      autoFocus
                    />
                    <div className={s.composerFooter}>
                      <div className={s.composerActions}>
                        <button
                          type="button"
                          className={s.btnCancel}
                          onClick={cancelEditing}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className={s.btnPrimary}
                          disabled={!editText.trim()}
                        >
                          Save changes
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className={s.noteTopRow}>
                      <p className={s.noteBody}>{note.text}</p>

                      {/* Kebab action menu moved to top right */}
                      <div
                        className={s.kebabContainer}
                        ref={isMenuOpen ? menuRef : undefined}
                      >
                        <IconButton
                          icon={<MoreVerticalIcon size="sm" />}
                          ariaLabel={`Options for note: ${note.text.slice(0, 24)}...`}
                          size="sm"
                          active={isMenuOpen}
                          aria-haspopup="menu"
                          aria-expanded={isMenuOpen}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId((prev) =>
                              prev === note.id ? null : note.id
                            );
                          }}
                        />

                        {isMenuOpen && (
                          <div className={s.dropdown} role="menu">
                            <button
                              type="button"
                              className={s.dropdownItem}
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                startEditing(note);
                              }}
                            >
                              <PencilMiniIcon />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className={`${s.dropdownItem} ${s.dropdownItemDanger}`}
                              role="menuitem"
                              onClick={() => {
                                setOpenMenuId(null);
                                handleDeleteNote(note.id);
                              }}
                            >
                              <TrashMiniIcon />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={s.noteFooter}>
                      <span className={s.metaTimestamp}>
                        {note.date}
                      </span>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={s.scratchpadEmpty}>{emptyText}</div>
      )}
    </div>
  );
}
