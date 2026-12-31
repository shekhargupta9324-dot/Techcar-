import { createAsyncThunk } from '@reduxjs/toolkit';

// Async action to fetch posts
export const fetchPosts = createAsyncThunk(
  'post/fetchPosts',
  async () => {
    return [
      { id: 1, title: 'First Post', content: 'Hello World!' },
      { id: 2, title: 'Another Post', content: 'This is another post.' },
    ];
  }
);
