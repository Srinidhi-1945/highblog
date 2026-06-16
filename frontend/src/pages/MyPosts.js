import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import PostCard from '../components/PostCard';
import { Button, Spinner, EmptyState } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function MyPosts() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get('/posts', { params: { author: user._id } });
      setPosts(data.posts);
    } catch {
      toast.error('Failed to load your posts.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleDeleted = (id) => setPosts(p => p.filter(x => x._id !== id));

  return (
    <div style={{ maxWidth: 1050, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1.5px solid #ddd5c0' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>My Posts</h1>
          <p style={{ color: '#8a7f6e', fontSize: 14 }}>{posts.length} post{posts.length !== 1 ? 's' : ''}</p>
        </div>
        <Button variant="gold" onClick={() => navigate('/new')}>+ New Post</Button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Spinner size={32} />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          subtitle="Write your first story and share it with the world."
          action={<Button variant="gold" onClick={() => navigate('/new')}>+ Write a post</Button>}
        />
      ) : (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {posts.map(post => (
            <PostCard key={post._id} post={post} onDeleted={handleDeleted} />
          ))}
        </div>
      )}
    </div>
  );
}
