import { useState } from 'react';
import { Calendar, Edit3, Eye, Image as ImageIcon, Trash2, User, Video } from 'lucide-react';
import { countWords, formatDateTime, getExcerpt } from '../utils/blogHelpers';

export default function BlogCard({ blog, onView, onEdit, onDelete }) {
  const [imgError, setImgError] = useState(false);
  const wordCount = countWords(blog.content);

  return (
    <article className="blog-card">
      <div className="card-media" onClick={() => onView(blog)}>
        {blog.imageUrl && !imgError ? (
          <img
            src={blog.imageUrl}
            alt={blog.title}
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="media-fallback">
            <span>{blog.category || 'Blog Post'}</span>
          </div>
        )}
        <div className="media-badges">
          {blog.imageUrl && !imgError && (
            <span className="media-tag" title="Contains image">
              <ImageIcon size={12} /> Image
            </span>
          )}
          {blog.videoUrl && (
            <span className="media-tag" title="Contains video">
              <Video size={12} /> Video
            </span>
          )}
        </div>
      </div>

      <div className="card-body">
        <div className="card-top-meta">
          <span className="category-pill">{blog.category || 'General'}</span>
          <span className="word-badge">{wordCount} words</span>
        </div>

        <h3 className="card-title" onClick={() => onView(blog)}>
          {blog.title}
        </h3>

        <p className="card-excerpt">{getExcerpt(blog.content, 24)}</p>

        <div className="card-author-row">
          <span>
            <User size={13} /> {blog.author || 'Anonymous'}
          </span>
          <span>
            <Calendar size={13} /> {formatDateTime(blog.updatedAt || blog.createdAt)}
          </span>
        </div>
      </div>

      <div className="card-actions">
        <button type="button" className="btn btn-sm btn-view" onClick={() => onView(blog)}>
          <Eye size={15} />
          <span>View</span>
        </button>
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => onEdit(blog)}>
          <Edit3 size={15} />
          <span>Edit</span>
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ghost-danger"
          onClick={() => onDelete(blog)}
          aria-label={`Delete ${blog.title}`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}
