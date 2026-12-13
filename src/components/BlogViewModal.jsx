import { useState } from 'react';
import { Calendar, Edit3, FileText, Trash2, User, X } from 'lucide-react';
import { countWords, formatDateTime, parseVideoSource } from '../utils/blogHelpers';

export default function BlogViewModal({ blog, onClose, onEdit, onDelete }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!blog) return null;

  const videoSource = parseVideoSource(blog.videoUrl);
  const wordCount = countWords(blog.content);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="view-blog-title">
      <div className="modal-card modal-xl">
        <div className="modal-header">
          <div className="view-header-meta">
            <span className="category-pill">{blog.category || 'General'}</span>
            <h2 id="view-blog-title">{blog.title}</h2>
            <div className="meta-row">
              <span>
                <User size={14} /> {blog.author || 'Anonymous'}
              </span>
              <span>
                <Calendar size={14} /> {formatDateTime(blog.updatedAt || blog.createdAt)}
              </span>
              <span>
                <FileText size={14} /> {wordCount} words
              </span>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close post view">
            <X size={20} />
          </button>
        </div>

        <div className="view-body">
          {blog.imageUrl && !imageFailed && (
            <div className="view-media-block">
              <img
                src={blog.imageUrl}
                alt={blog.title}
                className="view-cover-img"
                onError={() => setImageFailed(true)}
              />
            </div>
          )}

          <div className="view-content">
            {blog.content.split(/\n+/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {videoSource && (
            <div className="view-video-block">
              <h3>Attached Video</h3>
              {videoSource.kind === 'iframe' ? (
                <div className="video-aspect">
                  <iframe
                    src={videoSource.src}
                    title={`${blog.title} video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video controls className="video-player" src={videoSource.src}>
                  Your browser does not support embedded video playback.
                </video>
              )}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-ghost-danger"
            onClick={() => onDelete(blog)}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
          <div className="footer-right-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onEdit(blog)}
            >
              <Edit3 size={16} />
              <span>Edit Blog</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
