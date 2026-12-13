import { useEffect, useState } from 'react';
import { Image as ImageIcon, Loader2, Save, Video, X } from 'lucide-react';
import { BLOG_CATEGORIES, MAX_CONTENT_WORDS, countWords } from '../utils/blogHelpers';

const EMPTY_FORM = {
  title: '',
  author: '',
  category: BLOG_CATEGORIES[0],
  imageUrl: '',
  videoUrl: '',
  content: '',
};

export default function BlogFormModal({
  isOpen,
  mode,
  initialBlog,
  onClose,
  onSubmit,
  isSubmitting,
  apiError,
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialBlog) {
      setFormData({
        title: initialBlog.title || '',
        author: initialBlog.author || '',
        category: initialBlog.category || BLOG_CATEGORIES[0],
        imageUrl: initialBlog.imageUrl || '',
        videoUrl: initialBlog.videoUrl || '',
        content: initialBlog.content || '',
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setValidationError('');
  }, [isOpen, mode, initialBlog]);

  if (!isOpen) return null;

  const wordCount = countWords(formData.content);
  const isOverLimit = wordCount > MAX_CONTENT_WORDS;
  const isNearLimit = wordCount >= 900 && wordCount <= MAX_CONTENT_WORDS;

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (validationError) setValidationError('');
  }

  function isValidOptionalUrl(url) {
    if (!url.trim()) return true;
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();

    const trimmedTitle = formData.title.trim();
    const trimmedAuthor = formData.author.trim();
    const trimmedContent = formData.content.trim();

    if (!trimmedTitle) {
      setValidationError('Please enter a blog title.');
      return;
    }
    if (!trimmedAuthor) {
      setValidationError('Please enter an author name.');
      return;
    }
    if (!trimmedContent) {
      setValidationError('Please write the blog content.');
      return;
    }
    if (wordCount > MAX_CONTENT_WORDS) {
      setValidationError(
        `Blog content exceeds the ${MAX_CONTENT_WORDS}-word limit (${wordCount} words). Please shorten it.`
      );
      return;
    }
    if (!isValidOptionalUrl(formData.imageUrl)) {
      setValidationError('Please enter a valid http/https Image URL (or leave it blank).');
      return;
    }
    if (!isValidOptionalUrl(formData.videoUrl)) {
      setValidationError('Please enter a valid http/https Video URL (or leave it blank).');
      return;
    }

    await onSubmit({
      title: trimmedTitle,
      author: trimmedAuthor,
      category: formData.category,
      imageUrl: formData.imageUrl.trim(),
      videoUrl: formData.videoUrl.trim(),
      content: trimmedContent,
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="blog-form-title">
      <div className="modal-card modal-lg">
        <div className="modal-header">
          <div>
            <h2 id="blog-form-title">{mode === 'edit' ? 'Edit Blog Post' : 'Create New Blog Post'}</h2>
            <p className="modal-subtitle">
              Add text, an optional cover image, and an optional video (max {MAX_CONTENT_WORDS} words)
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="blog-form" noValidate>
          <div className="form-field">
            <label htmlFor="blog-title">Blog Title *</label>
            <input
              id="blog-title"
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Enter an engaging headline..."
              maxLength={120}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="blog-author">Author *</label>
              <input
                id="blog-author"
                type="text"
                value={formData.author}
                onChange={(e) => handleChange('author', e.target.value)}
                placeholder="Your name"
                maxLength={60}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="blog-category">Category</label>
              <select
                id="blog-category"
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="blog-image">
                <ImageIcon size={14} /> Cover Image URL (optional)
              </label>
              <input
                id="blog-image"
                type="url"
                value={formData.imageUrl}
                onChange={(e) => handleChange('imageUrl', e.target.value)}
                placeholder="https://example.com/photo.jpg"
              />
            </div>

            <div className="form-field">
              <label htmlFor="blog-video">
                <Video size={14} /> Video URL (YouTube / MP4, optional)
              </label>
              <input
                id="blog-video"
                type="url"
                value={formData.videoUrl}
                onChange={(e) => handleChange('videoUrl', e.target.value)}
                placeholder="https://youtube.com/watch?v=... or .mp4"
              />
            </div>
          </div>

          <div className="form-field">
            <div className="label-row">
              <label htmlFor="blog-content">Blog Content *</label>
              <span
                className={`word-counter ${
                  isOverLimit ? 'counter-error' : isNearLimit ? 'counter-warn' : ''
                }`}
              >
                {wordCount} / {MAX_CONTENT_WORDS} words
              </span>
            </div>
            <textarea
              id="blog-content"
              rows={8}
              value={formData.content}
              onChange={(e) => handleChange('content', e.target.value)}
              placeholder="Write your blog content here (maximum 1000 words)..."
              className={isOverLimit ? 'textarea-error' : ''}
              required
            />
            {isOverLimit && (
              <p className="field-hint-error">
                Maximum limit of {MAX_CONTENT_WORDS} words exceeded by {wordCount - MAX_CONTENT_WORDS}{' '}
                word{wordCount - MAX_CONTENT_WORDS === 1 ? '' : 's'}.
              </p>
            )}
          </div>

          {(validationError || apiError) && (
            <div className="form-error-box" role="alert">
              {validationError || apiError}
            </div>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || isOverLimit}
            >
              {isSubmitting ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              <span>{mode === 'edit' ? 'Update Blog' : 'Publish Blog'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
