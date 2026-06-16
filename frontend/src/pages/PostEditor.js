import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { Button, FormField, Input, Textarea, Select, Spinner } from '../components/UI';
import toast from 'react-hot-toast';

const TAGS = ['', 'Story', 'Essay', 'Technology', 'Travel', 'Life', 'Opinion', 'Poetry', 'Other'];
const MAX_FILES = 5;
const MAX_SIZE_MB = 100;

export default function PostEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const [form, setForm] = useState({ title: '', body: '', tag: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingPost, setLoadingPost] = useState(!!id);
  const [existingMedia, setExistingMedia] = useState([]);
  const [removeMedia, setRemoveMedia] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const { data } = await api.get(`/posts/${id}`);
        const p = data.post;
        setForm({ title: p.title, body: p.body || '', tag: p.tag || '' });
        setExistingMedia(p.media || []);
      } catch {
        toast.error('Post not found.');
        navigate('/');
      } finally {
        setLoadingPost(false);
      }
    })();
  }, [id, navigate]);

  useEffect(() => {
    const urls = newFiles.map(f => ({
      url: URL.createObjectURL(f),
      type: f.type.startsWith('video/') ? 'video' : 'image',
      name: f.name,
      size: f.size,
    }));
    setPreviews(urls);
    return () => urls.forEach(u => URL.revokeObjectURL(u.url));
  }, [newFiles]);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    const totalAllowed = MAX_FILES - (existingMedia.length - removeMedia.length);
    if (selected.length > totalAllowed) {
      toast.error(`You can only have ${MAX_FILES} media files per post.`);
      return;
    }
    const oversized = selected.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (oversized.length > 0) {
      toast.error(`Files must be under ${MAX_SIZE_MB}MB each.`);
      return;
    }
    const invalid = selected.filter(f => !f.type.startsWith('image/') && !f.type.startsWith('video/'));
    if (invalid.length > 0) {
      toast.error('Only images and videos are allowed.');
      return;
    }
    setNewFiles(selected);
  };

  const removeNewFile = (index) => {
    setNewFiles(prev => prev.filter((_, i) => i !== index));
  };

  const toggleRemoveExisting = (filename) => {
    setRemoveMedia(prev =>
      prev.includes(filename) ? prev.filter(f => f !== filename) : [...prev, filename]
    );
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Title must be at least 3 characters.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('body', form.body);
      formData.append('tag', form.tag);
      newFiles.forEach(file => formData.append('media', file));
      if (id && removeMedia.length > 0) {
        formData.append('removeMedia', JSON.stringify(removeMedia));
      }

      if (id) {
        await api.patch(`/posts/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Post updated!');
        navigate(`/post/${id}`);
      } else {
        const { data } = await api.post('/posts', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Post published!');
        navigate(`/post/${data.post._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const wordCount = form.body.trim() ? form.body.trim().split(/\s+/).length : 0;
  const totalMedia = (existingMedia.length - removeMedia.length) + newFiles.length;

  if (loadingPost) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
      <Spinner size={36} />
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <button
        onClick={() => navigate(-1)}
        style={{ background: 'none', border: 'none', color: '#8a7f6e', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1.5rem', fontFamily: "'DM Sans',sans-serif" }}
      >
        ← Back
      </button>

      <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>
        {id ? 'Edit post' : 'Write a new post'}
      </h2>

      <div style={{ background: '#fff', border: '1.5px solid #ddd5c0', borderRadius: 10, padding: '2rem', boxShadow: '0 1px 4px rgba(26,18,8,0.07)' }}>
        <form onSubmit={handleSubmit}>

          <FormField label="Title" error={errors.title}>
            <Input
              type="text"
              placeholder="Give your story a title…"
              value={form.title}
              error={errors.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              maxLength={120}
            />
            <div style={{ fontSize: 12, color: '#8a7f6e', marginTop: 4, textAlign: 'right' }}>
              {form.title.length}/120
            </div>
          </FormField>

          <FormField label="Category">
            <Select value={form.tag} onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}>
              {TAGS.map(t => <option key={t} value={t}>{t || 'No category'}</option>)}
            </Select>
          </FormField>

          <FormField label="Body (optional if media is attached)">
            <Textarea
              placeholder="Write your story here… (optional if uploading photos/videos)"
              value={form.body}
              onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
            />
            <div style={{ fontSize: 12, color: '#8a7f6e', marginTop: 4 }}>
              {wordCount} words · ~{Math.max(1, Math.ceil(wordCount / 200))} min read
            </div>
          </FormField>

          <FormField label={`Photos & Videos (${totalMedia}/${MAX_FILES} max)`}>
            <div
              onClick={() => fileInputRef.current.click()}
              style={{
                border: '2px dashed #ddd5c0', borderRadius: 8, padding: '2rem',
                textAlign: 'center', cursor: 'pointer', background: '#faf8f3',
                transition: 'border-color .15s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#c9a84c'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#ddd5c0'}
            >
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>📎</div>
              <p style={{ fontSize: 14, color: '#8a7f6e', marginBottom: 4 }}>
                Click to upload photos or videos
              </p>
              <p style={{ fontSize: 12, color: '#b0a898' }}>
                JPG, PNG, GIF, WEBP, MP4, WEBM · Max {MAX_SIZE_MB}MB · Up to {MAX_FILES} files
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </FormField>

          {/* Existing media in edit mode */}
          {existingMedia.length > 0 && (
            <div style={{ marginBottom: '1.2rem' }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: '#8a7f6e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                Current Media
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                {existingMedia.map(m => {
                  const marked = removeMedia.includes(m.filename);
                  return (
                    <div key={m.filename} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: `2px solid ${marked ? '#c0392b' : '#ddd5c0'}`, opacity: marked ? 0.5 : 1 }}>
                      {m.type === 'image'
                        ? <img src={m.url} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} />
                        : <video src={m.url} style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} />
                      }
                      <button
                        type="button"
                        onClick={() => toggleRemoveExisting(m.filename)}
                        style={{
                          position: 'absolute', top: 6, right: 6,
                          background: marked ? '#2d7a4f' : '#c0392b',
                          color: '#fff', border: 'none', borderRadius: '50%',
                          width: 24, height: 24, cursor: 'pointer', fontSize: 13,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        {marked ? '↩' : '×'}
                      </button>
                      {marked && (
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#c0392b', color: '#fff', fontSize: 11, textAlign: 'center', padding: '2px 0' }}>
                          Will be removed
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* New file previews */}
          {previews.length > 0 && (
            <div style={{ marginBottom: '1.2rem' }}>
              <p style={{ fontSize: 12, fontWeight: 500, color: '#8a7f6e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>
                New Files to Upload
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                {previews.map((p, i) => (
                  <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', border: '2px solid #c9a84c' }}>
                    {p.type === 'image'
                      ? <img src={p.url} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} />
                      : (
                        <div style={{ width: '100%', height: 120, background: '#1a1208', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                          <span style={{ fontSize: '2rem' }}>🎬</span>
                          <span style={{ fontSize: 11, color: '#ddd5c0', textAlign: 'center', padding: '0 8px', wordBreak: 'break-all' }}>{p.name}</span>
                        </div>
                      )
                    }
                    <button
                      type="button"
                      onClick={() => removeNewFile(i)}
                      style={{
                        position: 'absolute', top: 6, right: 6,
                        background: '#c0392b', color: '#fff', border: 'none',
                        borderRadius: '50%', width: 24, height: 24,
                        cursor: 'pointer', fontSize: 14,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      ×
                    </button>
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(26,18,8,0.7)', color: '#fff', fontSize: 10, textAlign: 'center', padding: '2px 4px' }}>
                      {(p.size / (1024 * 1024)).toFixed(1)} MB
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: '1rem' }}>
            <Button variant="outline" onClick={() => navigate(-1)} type="button">Cancel</Button>
            <Button variant="gold" type="submit" loading={saving}>
              {id ? 'Save changes' : 'Publish post'}
            </Button>
          </div>

        </form>
      </div>
    </div>
  );
}