import { useState } from "react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { validateComment } from "../lib/validation";
import { formatDateTime } from "../lib/dates";
import ConfirmDialog from "./ConfirmDialog";

export default function CommentThread({ shopId }) {
  const { comments, addComment, updateComment, deleteComment } = useData();
  const { showToast } = useToast();
  const shopComments = comments
    .filter((c) => c.shopId === shopId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editBody, setEditBody] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    const errors = validateComment(body);
    if (Object.keys(errors).length > 0) {
      setError(errors.body);
      return;
    }
    if (!author.trim()) {
      setError("Tell us who observed this.");
      return;
    }
    addComment(shopId, author, body);
    setBody("");
    setError(null);
    showToast("Observation added to the field notes.");
  }

  function startEdit(comment) {
    setEditingId(comment.id);
    setEditBody(comment.body);
  }

  function saveEdit(id) {
    const errors = validateComment(editBody);
    if (Object.keys(errors).length > 0) return;
    updateComment(id, editBody);
    setEditingId(null);
    showToast("Observation updated.");
  }

  return (
    <div className="comment-thread">
      <h4 className="comment-thread__title">Informal field observations</h4>

      {shopComments.length === 0 ? (
        <p className="text-soft comment-thread__empty">
          No informal observations. Everyone is apparently writing the paper.
        </p>
      ) : (
        <ul className="stack-sm comment-thread__list">
          {shopComments.map((c) => (
            <li key={c.id} className="comment-thread__item">
              {editingId === c.id ? (
                <div className="stack-sm">
                  <textarea
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    maxLength={500}
                    aria-label="Edit observation"
                  />
                  <div className="cluster">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => saveEdit(c.id)}>
                      Save
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="comment-thread__meta">
                    <strong>{c.author}</strong>
                    <span className="text-faint mono"> · {formatDateTime(c.createdAt)}</span>
                    {c.updatedAt !== c.createdAt && <span className="text-faint"> (edited)</span>}
                  </div>
                  <p className="comment-thread__body">{c.body}</p>
                  <div className="cluster">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setPendingDelete(c.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="comment-thread__composer stack-sm">
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor={`comment-author-${shopId}`}>Your name</label>
          <input
            id={`comment-author-${shopId}`}
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Field observer"
          />
        </div>
        <div className={`field ${error ? "has-error" : ""}`} style={{ marginBottom: 0 }}>
          <label htmlFor={`comment-body-${shopId}`}>Add an informal field observation</label>
          <textarea
            id={`comment-body-${shopId}`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={500}
            rows={2}
          />
          {error && <span className="error">{error}</span>}
        </div>
        <button type="submit" className="btn btn-outline btn-sm" style={{ alignSelf: "flex-start" }}>
          Add observation
        </button>
      </form>

      <ConfirmDialog
        open={pendingDelete != null}
        title="Withdraw this observation?"
        description="This will remove the field observation permanently from this browser."
        confirmLabel="Withdraw"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          deleteComment(pendingDelete);
          setPendingDelete(null);
          showToast("Observation withdrawn.");
        }}
      />
    </div>
  );
}
