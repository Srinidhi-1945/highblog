import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Avatar, TagBadge, Button, Spinner, ConfirmModal } from '../components/UI';
import toast from 'react-hot-toast';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function PostView() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/posts/${id}`);
        setPost(data.post);
      } catch {
        toast.error('Post not found.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/posts/${id}`);
      toast.success('Post deleted.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
      setDeleting(false);
      setShowConfirm(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
      <Spinner size={36} />
    </div>
  );

  if (!post) return null;

  const isOwner = user && post.author?._id === user._id;
  const wasEdited = post.updatedAt && post.updatedAt !== post.createdAt;
  const images = (post.media || []).filter(m => m.type === 'image');
  const videos = (post.media || []).filter(m => m.type === 'video');

  return (
    <>
      {showConfirm && (
        <ConfirmModal
          title="Delete this post?"
          message="This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setShowConfirm(false)}
        />
      )}

      <div style={{ maxWidth: 740, margin: '0 auto', padding: '2rem 1.5rem' }}>
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 'none', color: '#8a7f6e', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1.5rem', fontFamily: "'DM Sans',sans-serif" }}
        >
          ← Back to stories
        </button>

        {post.tag && <div style={{ marginBottom: '0.8rem' }}><TagBadge tag={post.tag} /></div>}

        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.8rem', lineHeight: 1.2 }}>{post.title}</h1>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: '#8a7f6e',
          paddingBottom: '1.5rem', borderBottom: '1.5px solid #ddd5c0', marginBottom: '2rem', flexWrap: 'wrap',
        }}>
          <Avatar name={post.author?.name || '?'} size={26} />
          <span style={{ fontWeight: 500, color: '#1a1208' }}>{post.author?.name}</span>
          <span>·</span>
          <span>{formatDate(post.createdAt)}</span>
          {post.readTime && <><span>·</span><span>{post.readTime} min read</span></>}
          {wasEdited && <><span>·</span><span>edited</span></>}
          {isOwner && (
            <>
              <span>·</span>
              <Button variant="outline" size="sm" onClick={() => navigate(`/edit/${post._id}`)}>Edit</Button>
              <Button variant="danger" size="sm" loading={deleting} onClick={() => setShowConfirm(true)}>Delete</Button>
            </>
          )}
        </div>

        {/* Body text */}
        {post.body && (
          <div style={{ fontFamily: "'Lora', serif", fontSize: '1.08rem', lineHeight: 1.9, color: '#2a2010', whiteSpace: 'pre-wrap', marginBottom: '2rem' }}>
            {post.body}
          </div>
        )}

        {/* Images grid */}
        {images.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: images.length === 1 ? '1fr' : images.length === 2 ? '1fr 1fr' : 'repeat(3, 1fr)',
              gap: 8,
              borderRadius: 10,
              overflow: 'hidden',
            }}>
              {images.map((img, i) => (
                <div key={i} style={{ position: 'relative', paddingTop: images.length === 1 ? '56%' : '75%', overflow: 'hidden', background: '#f2ede2' }}>
                  <img
                    src={img.url}
                    alt={img.originalName || ''}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                    onClick={() => window.open(img.url, '_blank')}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {videos.map((vid, i) => (
              <div key={i} style={{ borderRadius: 10, overflow: 'hidden', background: '#1a1208' }}>
                <video
                  src={vid.url}
                  controls
                  style={{ width: '100%', maxHeight: 480, display: 'block' }}
                />
                {vid.originalName && (
                  <div style={{ padding: '8px 12px', fontSize: 12, color: '#8a7f6e', background: '#faf8f3', borderTop: '1px solid #ddd5c0' }}>
                    🎬 {vid.originalName}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Author box */}
        <div style={{
          marginTop: '3rem', padding: '1.5rem',
          border: '1.5px solid #ddd5c0', borderRadius: 10, background: '#faf8f3',
          display: 'flex', alignItems: 'flex-start', gap: 14,
        }}>
          <Avatar name={post.author?.name || '?'} size={44} />
          <div>
            <p style={{ fontWeight: 500, marginBottom: 4 }}>{post.author?.name}</p>
            {post.author?.bio && <p style={{ fontSize: 14, color: '#8a7f6e' }}>{post.author.bio}</p>}
          </div>
        </div>
      </div>
    </>
  );
}