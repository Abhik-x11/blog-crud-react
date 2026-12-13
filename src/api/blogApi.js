import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractApiError(error, fallback = 'Request failed. Please try again.') {
  if (error?.response) {
    return `Server error (${error.response.status}): ${error.response.statusText || fallback}`;
  }
  if (error?.request) {
    return `Unable to reach JSON Server at ${API_BASE_URL}. Make sure "npm run server" is running.`;
  }
  return error?.message || fallback;
}

export async function fetchBlogs() {
  const response = await apiClient.get('/blogs?_sort=id&_order=desc');
  return response.data;
}

export async function fetchBlogById(id) {
  const response = await apiClient.get(`/blogs/${id}`);
  return response.data;
}

export async function createBlog(blogPayload) {
  const response = await apiClient.post('/blogs', blogPayload);
  return response.data;
}

export async function updateBlog(id, blogPayload) {
  const response = await apiClient.put(`/blogs/${id}`, blogPayload);
  return response.data;
}

export async function deleteBlog(id) {
  await apiClient.delete(`/blogs/${id}`);
  return id;
}
