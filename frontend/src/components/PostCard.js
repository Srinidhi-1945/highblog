import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TagBadge, Button, ConfirmModal } from './UI';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function excerpt(text, len = 160) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len) + '…' : text;
}

export default function PostCard({ post, onDeleted }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isOwner = user && post.author?._id === user._id;
  const firstImage = (post.media || []).find(m => m.type === 'image');
  const videoCount = (post.media || []).filter(m => m.type === 'video').length;
  const imageCount = (post.media || []).filter(m => m.type === 'image').length;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/posts/${post._id}`);
      toast.success('Post deleted.');
      onDeleted && onDeleted(post._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    } finally {
      setDeleting(false);
      setShowConfirm(false);
    }
  };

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

      <article
        style={{
          background: '#fff', border: '1.5px solid #ddd5c0', borderRadius: 10,
          overflow: 'hidden', boxShadow: '0 1px 4px rgba(26,18,8,0.07)',
          transition: 'border-color .15s, box-shadow .15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#e8d5a3'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(26,18,8,0.1)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = '#ddd5c0'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(26,18,8,0.07)'; }}
      >
        {/* Thumbnail image */}
        {firstImage && (
          <div
            onClick={() => navigate(`/post/${post._id}`)}
            style={{ width: '100%', paddingTop: '45%', position: 'relative', overflow: 'hidden', cursor: 'pointer', background: '#f2ede2' }}
          >
            <img
              src={firstImage.url}
              alt={post.title}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {/* Media count badge */}
            {(imageCount > 1 || videoCount > 0) && (
              <div style={{
                position: 'absolute', bottom: 8, right: 8,
                background: 'rgba(26,18,8,0.75)', color: '#fff',
                fontSize: 12, padding: '3px 8px', borderRadius: 20,
                display: 'flex', gap: 8,
              }}>
                {imageCount > 1 && <span>🖼 {imageCount}</span>}
                {videoCount > 0 && <span>🎬 {videoCount}</span>}
              </div>
            )}
          </div>
        )}

        {/* No image but has video */}
        {!firstImage && videoCount > 0 && (
          <div
            onClick={() => navigate(`/post/${post._id}`)}
            style={{ width: '100%', height: 120, background: '#1a1208', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer' }}
          >
            <span style={{ fontSize: '2rem' }}>🎬</span>
            <span style={{ color: '#ddd5c0', fontSize: 14 }}>{videoCount} video{videoCount > 1 ? 's' : ''}</span>
          </div>
        )}

        <div style={{ padding: '1.25rem' }}>
          {/* Title + actions */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.6rem' }}>
            <h3
              onClick={() => navigate(`/post/${post._id}`)}
              style={{ fontFamily: "'Lora',serif", fontSize: '1.15rem', color: '#1a1208', cursor: 'pointer', flex: 1, lineHeight: 1.35, transition: 'color .15s' }}
              onMouseEnter={e => e.target.style.color = '#a85030'}
              onMouseLeave={e => e.target.style.color = '#1a1208'}
            >
              {post.title}
            </h3>
            {isOwner && (
              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/edit/${post._id}`)}>Edit</Button>
                <Button variant="danger" size="sm" loading={deleting} onClick={() => setShowConfirm(true)}>Delete</Button>
              </div>
            )}
          </div>

          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#8a7f6e', marginBottom: '0.7rem', flexWrap: 'wrap' }}>
            <span>{formatDate(post.createdAt)}</span>
            {post.readTime && <><span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ddd5c0', display: 'inline-block' }} /><span>{post.readTime} min read</span></>}
            {post.tag && <><span style={{ width: 4, height: 4, borderRadius: '50%', background: '#ddd5c0', display: 'inline-block' }} /><TagBadge tag={post.tag} /></>}
          </div>

          {/* Excerpt */}
          {post.body && (
            <p style={{ fontSize: 14, color: '#5a5040', lineHeight: 1.75, marginBottom: '1rem' }}>
              {excerpt(post.body)}
            </p>
          )}

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar name={post.author?.name || '?'} size={26} />
              <span style={{ fontSize: 13, color: '#8a7f6e' }}>{post.author?.name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate(`/post/${post._id}`)}>
              Read more →
            </Button>
          </div>
        </div>
      </article>
    </>
  );
}