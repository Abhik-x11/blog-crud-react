import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';

export default function ConfirmDeleteModal({
  blog,
  onCancel,
  onConfirm,
  isDeleting,
  apiError,
}) {
  if (!blog) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
      <div className="modal-card modal-sm">
        <div className="delete-header">
          <div className="danger-icon" aria-hidden="true">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h2 id="delete-title">Delete Blog Post?</h2>
            <p className="modal-subtitle">
              Are you sure you want to delete <strong>&ldquo;{blog.title}&rdquo;</strong>? This
              removes it from JSON Server permanently.
            </p>
          </div>
        </div>

        {apiError && (
          <div className="form-error-box" role="alert">
            {apiError}
          </div>
        )}

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />}
            <span>Delete Blog</span>
          </button>
        </div>
      </div>
    </div>
  );
}
