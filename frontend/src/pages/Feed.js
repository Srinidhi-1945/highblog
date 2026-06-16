import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import PostCard from '../components/PostCard';
import { Button, Spinner, EmptyState } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TAGS = ['Story', 'Essay', 'Technology', 'Travel', 'Life', 'Opinion', 'Poetry', 'Other'];

export default function Feed() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState('');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = activeTag ? { tag: activeTag } : {};
      const { data } = await api.get('/posts', { params });
      setPosts(data.posts);
    } catch {
      toast.error('Failed to load posts.');
    } finally {
      setLoading(false);
    }
  }, [activeTag]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleDeleted = (id) => setPosts(p => p.filter(x => x._id !== id));

  return (
    <div style={{ maxWidth: 1050, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1.5px solid #ddd5c0' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>All Stories</h1>
          <p style={{ color: '#8a7f6e', fontSize: 14 }}>{posts.length} post{posts.length !== 1 ? 's' : ''}</p>
        </div>
        {user && (
          <Button variant="gold" onClick={() => navigate('/new')}>+ Write a post</Button>
        )}
      </div>

      {/* Tag filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTag('')}
          style={{
            padding: '5px 14px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
            border: `1.5px solid ${activeTag === '' ? '#c9a84c' : '#ddd5c0'}`,
            background: activeTag === '' ? '#c9a84c' : 'transparent',
            color: activeTag === '' ? '#fff' : '#8a7f6e',
            fontFamily: "'DM Sans',sans-serif",
            transition: 'all .15s',
          }}
        >
          All
        </button>
        {TAGS.map(tag => (
          <button
            key={tag}
            onClick={() => setActiveTag(t => t === tag ? '' : tag)}
            style={{
              padding: '5px 14px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
              border: `1.5px solid ${activeTag === tag ? '#c9a84c' : '#ddd5c0'}`,
              background: activeTag === tag ? '#c9a84c' : 'transparent',
              color: activeTag === tag ? '#fff' : '#8a7f6e',
              fontFamily: "'DM Sans',sans-serif",
              transition: 'all .15s',
            }}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <Spinner size={32} />
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          title="No stories yet"
          subtitle={activeTag ? `No posts tagged "${activeTag}" yet.` : 'Be the first to publish a story!'}
          action={user && <Button variant="gold" onClick={() => navigate('/new')}>+ Write a post</Button>}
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
