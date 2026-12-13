# BlogPress — Assignment 9: Blog Application using CRUD

A responsive React.js Blog Application supporting full **CRUD (Create, Read, Update, Delete)** operations powered by **Axios** and **JSON Server** (`db.json`).

## Features

- **Add, Edit, View & Delete Blogs**: Create new posts, read full articles in a rich media modal, update existing posts, and delete with confirmation.
- **Text, Images & Videos**: Supports formatted multi-paragraph text, cover images, YouTube/Vimeo embeds, and direct MP4/WebM videos.
- **1000-Word Content Limit**: Real-time word counter and form validation enforce a maximum limit of **1000 words** per blog post.
- **Keyword Search**: Instant search across blog titles, content, authors, and categories.
- **Error & State Handling**: Displays a loading spinner while fetching, an actionable error banner with retry if the JSON Server request fails, and clear empty-state messages.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run both JSON Server (port `3001`) and React frontend (port `5173`)**:
   ```bash
   npm run dev
   ```
   Or run them in two separate terminals:
   ```bash
   npm run server
   npm run client
   ```

3. **Production build**:
   ```bash
   npm run build
   ```
