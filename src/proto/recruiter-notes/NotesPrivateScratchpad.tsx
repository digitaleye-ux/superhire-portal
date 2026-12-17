import { useState, useRef, useEffect } from "react";
import type {
  CandidateDetail,
  CandidateNote,
  NoteVisibility,
} from "@/proto/candidate-panel/data";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import { Textarea } from "@/components/shared/Textarea";
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/components/shared/SegmentedControl";
import { MoreVerticalIcon, UsersRoundIcon } from "@/components/shared/Icon";
import {
  useRecruiterNotes,
  LockMiniIcon,
  PlusMiniIcon,
  PencilMiniIcon,
  TrashMiniIcon,
} from "./useRecruiterNotes";
import s from "./RecruiterNotes.module.css";

const VISIBILITY_OPTIONS: SegmentedControlOption<NoteVisibility>[] = [
  { value: "superhire", label: "Share with SuperHire" },
  { value: "private", label: "Private to me" },
];

export interface NotesPrivateScratchpadProps {
  detail: CandidateDetail;
  title?: string;
  description?: string;
  emptyText?: string;
  placeholder?: string;
  /** Enables "Share with SuperHire" vs "Private" toggle per note. Defaults to true when uncontrolled (recruiter view). */
  allowVisibilityToggle?: boolean;
  /** Optional controlled notes array (overrides internal recruiter notes state). */
  notes?: CandidateNote[];
  /** Optional override to open an external composer (e.g. drawer footer) instead of inline. */
  onRequestAddNote?: () => void;
  /** Optional override to open an external edit composer (e.g. drawer footer) instead of inline. */
  onRequestEditNote?: (note: CandidateNote) => void;
  onAddNote?: (text: string, visibility?: NoteVisibility, topic?: string) => void;
  onUpdateNote?: (
    noteId: string,
    text: string,
    visibility?: NoteVisibility,
    topic?: string
  ) => void;
  onDeleteNote?: (noteId: string) => void;
}

interface RoundStyleNoteComposerProps {
  title: string;
  submitLabel: string;
  showVisibility?: boolean;
  placeholder?: string;
  topic: string;
  onTopicChange: (next: string) => void;
  visibility: NoteVisibility;
  onVisibilityChange: (next: NoteVisibility) => void;
  text: string;
  onTextChange: (next: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  inputRef?: React.RefObject<HTMLTextAreaElement>;
}

function RoundStyleNoteComposer({
  title,
  submitLabel,
  showVisibility = true,
  placeholder: customPlaceholder,
  topic: _topic,
  onTopicChange: _onTopicChange,
  visibility,
  onVisibilityChange,
  text,
  onTextChange,
  onSubmit,
  onCancel,
  inputRef,
}: RoundStyleNoteComposerProps) {
  const placeholder =
    customPlaceholder ?? "Add a note for SuperHire or a private reminder…";

  return (
    <form
      className={s.roundComposerBox}
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSubmit();
      }}
    >
      {(title !== "Add note" || showVisibility) && (
        <div className={s.roundComposerHeader}>
          {title !== "Add note" && (
            <p className={s.roundComposerTitle}>{title}</p>
          )}
          {showVisibility && (
            <div className={s.roundComposerVisibility}>
              <SegmentedControl<NoteVisibility>
                options={VISIBILITY_OPTIONS}
                value={visibility}
                onChange={onVisibilityChange}
                size="sm"
                ariaLabel="Note visibility"
              />
            </div>
          )}
        </div>
      )}

      <Textarea
        ref={inputRef}
        rows={3}
        value={text}
        placeholder={placeholder}
        aria-label={title}
        onChange={(e) => onTextChange(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            if (text.trim()) onSubmit();
          } else if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
        autoFocus
      />

      <div className={s.roundComposerFooter}>
        <Button type="button" variant="secondary" size="md" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" disabled={!text.trim()}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

/**
 * Candidate Notes Scratchpad
 * - Recruiter view: Supports two-tier visibility ("Share with SuperHire" vs "Private")
 * - Employer view (controlled): Strictly private "Hiring team notes"
 */
export function NotesPrivateScratchpad({
  detail,
  title = "Recruiter notes",
  description,
  emptyText,
  placeholder,
  allowVisibilityToggle,
  notes: controlledNotes,
  onRequestAddNote,
  onRequestEditNote,
  onAddNote: externalAddNote,
  onUpdateNote: externalUpdateNote,
  onDeleteNote: externalDeleteNote,
}: NotesPrivateScratchpadProps) {
  const internal = useRecruiterNotes(detail);
  const isControlled = controlledNotes !== undefined;
  const showVisibility = allowVisibilityToggle ?? !isControlled;

  const resolvedDescription =
    description ??
    (showVisibility
      ? "Share context with SuperHire, or keep notes private to you."
      : "Notes are private and won’t be shared with the employer.");
  const resolvedEmptyText =
    emptyText ??
    (showVisibility
      ? "No notes yet. Share availability, comp flexibility, or competing offers with SuperHire—or add a private reminder."
      : "No private notes yet. Record preferences, availability, compensation flexibility, or follow-up reminders.");
  const resolvedPlaceholder =
    placeholder ??
    (showVisibility
      ? "Add context for SuperHire (e.g., available after 5 PM, competing offer) or a private reminder…"
      : "Add a note (e.g., available after 5 PM, evaluating another offer)…");

  const [controlledDraft, setControlledDraft] = useState("");
  const [controlledDraftTopic, setControlledDraftTopic] = useState(
    "Availability & scheduling"
  );
  const [controlledDraftVisibility, setControlledDraftVisibility] =
    useState<NoteVisibility>("superhire");
  const [controlledEditingId, setControlledEditingId] = useState<string | null>(null);
  const [controlledEditText, setControlledEditText] = useState("");
  const [controlledEditTopic, setControlledEditTopic] = useState(
    "Availability & scheduling"
  );
  const [controlledEditVisibility, setControlledEditVisibility] =
    useState<NoteVisibility>("superhire");

  const notes = isControlled ? controlledNotes : internal.notes;
  const draftText = isControlled ? controlledDraft : internal.draftText;
  const setDraftText = isControlled ? setControlledDraft : internal.setDraftText;
  const draftTopic = isControlled ? controlledDraftTopic : internal.draftTopic;
  const setDraftTopic = isControlled
    ? setControlledDraftTopic
    : internal.setDraftTopic;
  const draftVisibility = isControlled
    ? controlledDraftVisibility
    : internal.draftVisibility;
  const setDraftVisibility = isControlled
    ? setControlledDraftVisibility
    : internal.setDraftVisibility;

  const editingId = isControlled ? controlledEditingId : internal.editingId;
  const editText = isControlled ? controlledEditText : internal.editText;
  const setEditText = isControlled ? setControlledEditText : internal.setEditText;
  const editTopic = isControlled ? controlledEditTopic : internal.editTopic;
  const setEditTopic = isControlled ? setControlledEditTopic : internal.setEditTopic;
  const editVisibility = isControlled
    ? controlledEditVisibility
    : internal.editVisibility;
  const setEditVisibility = isControlled
    ? setControlledEditVisibility
    : internal.setEditVisibility;

  const handleAddNote = () => {
    if (isControlled) {
      const trimmed = controlledDraft.trim();
      if (!trimmed) return;
      if (showVisibility) {
        externalAddNote?.(trimmed, controlledDraftVisibility, controlledDraftTopic);
      } else {
        externalAddNote?.(trimmed);
      }
      setControlledDraft("");
      setControlledDraftTopic("Availability & scheduling");
      setControlledDraftVisibility("superhire");
    } else {
      internal.handleAddNote();
    }
  };

  const startEditing = (note: CandidateNote) => {
    if (onRequestEditNote) {
      onRequestEditNote(note);
      return;
    }
    if (isControlled) {
      setControlledEditingId(note.id);
      setControlledEditText(note.text);
      setControlledEditTopic(note.topic ?? "Availability & scheduling");
      setControlledEditVisibility(note.visibility ?? "superhire");
    } else {
      internal.startEditing(note);
    }
  };

  const cancelEditing = () => {
    if (isControlled) {
      setControlledEditingId(null);
      setControlledEditText("");
      setControlledEditTopic("Availability & scheduling");
      setControlledEditVisibility("superhire");
    } else {
      internal.cancelEditing();
    }
  };

  const handleSaveEdit = (id: string) => {
    if (isControlled) {
      const trimmed = controlledEditText.trim();
      if (!trimmed) return;
      if (showVisibility) {
        externalUpdateNote?.(id, trimmed, controlledEditVisibility, controlledEditTopic);
      } else {
        externalUpdateNote?.(id, trimmed);
      }
      setControlledEditingId(null);
      setControlledEditText("");
      setControlledEditTopic("Availability & scheduling");
      setControlledEditVisibility("superhire");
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
  const roundInputRef = useRef<HTMLTextAreaElement>(null);

  // Focus input when composer opens
  useEffect(() => {
    if (!isAdding) return;
    if (showVisibility) {
      roundInputRef.current?.focus();
    } else {
      composerRef.current?.focus();
    }
  }, [isAdding, showVisibility]);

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
              onClick={() => (onRequestAddNote ? onRequestAddNote() : setIsAdding(true))}
            >
              Add note
            </LinkButton>
          )}
        </div>

        <p className={s.headerDescription}>{resolvedDescription}</p>
      </div>

      {/* Interactive composer on demand */}
      {isAdding && (
        <RoundStyleNoteComposer
          title="Add note"
          submitLabel="Save note"
          showVisibility={showVisibility}
          placeholder={resolvedPlaceholder}
          topic={draftTopic}
          onTopicChange={setDraftTopic}
          visibility={draftVisibility}
          onVisibilityChange={setDraftVisibility}
          text={draftText}
          onTextChange={setDraftText}
          onSubmit={() => {
            handleAddNote();
            setIsAdding(false);
          }}
          onCancel={() => {
            setDraftText("");
            setIsAdding(false);
          }}
          inputRef={roundInputRef}
        />
      )}

      {/* Saved Notes: Rendered as distinct cards with top-right kebab action menu */}
      {notes.length > 0 ? (
        <ul className={s.savedNotesList} aria-label={`${title} list`}>
          {notes.map((note) => {
            const isEditing = editingId === note.id;
            const isMenuOpen = openMenuId === note.id;
            const noteVisibility: NoteVisibility = note.visibility ?? "superhire";

            return (
              <li
                key={note.id}
                className={`${s.savedNoteCard} ${
                  showVisibility && noteVisibility === "private"
                    ? s.savedNoteCardPrivate
                    : ""
                }`}
              >
                {isEditing ? (
                  showVisibility ? (
                    <RoundStyleNoteComposer
                      title="Edit note"
                      submitLabel="Save changes"
                      topic={editTopic}
                      onTopicChange={setEditTopic}
                      visibility={editVisibility}
                      onVisibilityChange={setEditVisibility}
                      text={editText}
                      onTextChange={setEditText}
                      onSubmit={() => handleSaveEdit(note.id)}
                      onCancel={cancelEditing}
                    />
                  ) : (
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
                  )
                ) : (
                  <>
                    {showVisibility && note.topic && note.topic !== "General note" && (
                      <span className={s.noteTopicLabel}>{note.topic}</span>
                    )}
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
                      {showVisibility && (
                        <Badge
                          variant={noteVisibility === "superhire" ? "brand" : "neutral"}
                          size="md"
                        >
                          {noteVisibility === "private" ? (
                            <LockMiniIcon />
                          ) : (
                            <UsersRoundIcon size="xs" />
                          )}
                          {noteVisibility === "superhire"
                            ? "Shared with SuperHire"
                            : "Private"}
                        </Badge>
                      )}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : !isAdding ? (
        <div className={s.scratchpadEmpty}>{resolvedEmptyText}</div>
      ) : null}
    </div>
  );
}
