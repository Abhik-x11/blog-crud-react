import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FilePlus2,
  Loader2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  createBlog,
  deleteBlog,
  extractApiError,
  fetchBlogs,
  updateBlog,
} from './api/blogApi';
import BlogCard from './components/BlogCard';
import BlogFormModal from './components/BlogFormModal';
import BlogViewModal from './components/BlogViewModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [formState, setFormState] = useState({ open: false, mode: 'add', blog: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mutationError, setMutationError] = useState('');

  const [viewingBlog, setViewingBlog] = useState(null);
  const [deletingBlog, setDeletingBlog] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadAllBlogs = useCallback(async () => {
    setIsLoading(true);
    setFetchError('');
    try {
      const data = await fetchBlogs();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setFetchError(extractApiError(err, 'Failed to fetch blogs from JSON Server.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllBlogs();
  }, [loadAllBlogs]);

  const filteredBlogs = useMemo(() => {
    const query = searchKeyword.trim().toLowerCase();
    if (!query) return blogs;

    return blogs.filter((blog) => {
      const titleMatch = (blog.title || '').toLowerCase().includes(query);
      const contentMatch = (blog.content || '').toLowerCase().includes(query);
      const authorMatch = (blog.author || '').toLowerCase().includes(query);
      const categoryMatch = (blog.category || '').toLowerCase().includes(query);
      return titleMatch || contentMatch || authorMatch || categoryMatch;
    });
  }, [blogs, searchKeyword]);

  function openAddModal() {
    setMutationError('');
    setFormState({ open: true, mode: 'add', blog: null });
  }

  function openEditModal(blog) {
    setViewingBlog(null);
    setMutationError('');
    setFormState({ open: true, mode: 'edit', blog });
  }

  function closeFormModal() {
    if (isSubmitting) return;
    setFormState({ open: false, mode: 'add', blog: null });
    setMutationError('');
  }

  async function handleFormSubmit(payload) {
    setIsSubmitting(true);
    setMutationError('');
    const now = new Date().toISOString();

    try {
      if (formState.mode === 'edit' && formState.blog) {
        const updated = await updateBlog(formState.blog.id, {
          ...formState.blog,
          ...payload,
          updatedAt: now,
        });
        setBlogs((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      } else {
        const created = await createBlog({
          ...payload,
          createdAt: now,
          updatedAt: now,
        });
        setBlogs((prev) => [created, ...prev]);
      }
      setFormState({ open: false, mode: 'add', blog: null });
    } catch (err) {
      setMutationError(extractApiError(err, 'Could not save blog post.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function openDeleteConfirm(blog) {
    setViewingBlog(null);
    setDeleteError('');
    setDeletingBlog(blog);
  }

  async function handleConfirmDelete() {
    if (!deletingBlog) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteBlog(deletingBlog.id);
      setBlogs((prev) => prev.filter((b) => b.id !== deletingBlog.id));
      setDeletingBlog(null);
    } catch (err) {
      setDeleteError(extractApiError(err, 'Failed to delete blog post.'));
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div className="header-brand">
            <div className="brand-icon" aria-hidden="true">
              <BookOpen size={24} />
            </div>
            <div>
              <h1>BlogPress</h1>
              <p className="subtitle">
                Create, read, update &amp; delete rich blog posts with Axios &amp; JSON Server
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={loadAllBlogs}
              disabled={isLoading}
              title="Refresh blogs from JSON Server"
            >
              <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              <FilePlus2 size={17} />
              <span>Add Blog</span>
            </button>
          </div>
        </header>

        <section className="toolbar" aria-label="Search blogs">
          <div className="search-box">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Search blogs by keyword (title, content, author, or category)..."
              aria-label="Search blogs by keyword"
            />
            {searchKeyword && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setSearchKeyword('')}
                aria-label="Clear search keyword"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <div className="count-pill">
            Showing {filteredBlogs.length} of {blogs.length} blog{blogs.length === 1 ? '' : 's'}
          </div>
        </section>

        <main>
          {isLoading ? (
            <div className="state-box" role="status" aria-live="polite">
              <Loader2 size={34} className="spin state-spinner" />
              <h2>Loading blogs...</h2>
              <p>Fetching posts from JSON Server REST API.</p>
            </div>
          ) : fetchError ? (
            <div className="state-box error-state" role="alert">
              <AlertCircle size={36} className="state-error-icon" />
              <h2>API Request Failed</h2>
              <p>{fetchError}</p>
              <button type="button" className="btn btn-primary" onClick={loadAllBlogs}>
                <RefreshCw size={16} />
                <span>Retry</span>
              </button>
            </div>
          ) : blogs.length === 0 ? (
            <div className="state-box empty-state">
              <BookOpen size={36} className="state-muted-icon" />
              <h2>No Blogs Available</h2>
              <p>Your blog collection is empty. Publish your first post to get started!</p>
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <FilePlus2 size={16} />
                <span>Add First Blog</span>
              </button>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="state-box empty-state">
              <Search size={34} className="state-muted-icon" />
              <h2>No Matching Blogs Found</h2>
              <p>
                No blogs matched the keyword <strong>&ldquo;{searchKeyword}&rdquo;</strong>.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSearchKeyword('')}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="blogs-grid">
              {filteredBlogs.map((blog) => (
                <BlogCard
                  key={blog.id}
                  blog={blog}
                  onView={setViewingBlog}
                  onEdit={openEditModal}
                  onDelete={openDeleteConfirm}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <BlogFormModal
        isOpen={formState.open}
        mode={formState.mode}
        initialBlog={formState.blog}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
        apiError={mutationError}
      />

      <BlogViewModal
        blog={viewingBlog}
        onClose={() => setViewingBlog(null)}
        onEdit={openEditModal}
        onDelete={openDeleteConfirm}
      />

      <ConfirmDeleteModal
        blog={deletingBlog}
        onCancel={() => !isDeleting && setDeletingBlog(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        apiError={deleteError}
      />
    </div>
  );
}
