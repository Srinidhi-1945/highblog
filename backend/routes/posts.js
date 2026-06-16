const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const Post = require('../models/Post');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

function buildMediaArray(files, baseUrl) {
  if (!files || files.length === 0) return [];
  return files.map(file => {
    const isVideo = file.mimetype.startsWith('video/');
    const folder = isVideo ? 'videos' : 'images';
    return {
      url: `${baseUrl}/uploads/${folder}/${file.filename}`,
      type: isVideo ? 'video' : 'image',
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
    };
  });
}

function deleteFiles(mediaArray) {
  mediaArray.forEach(m => {
    const folder = m.type === 'video' ? 'videos' : 'images';
    const filePath = path.join(__dirname, '..', 'uploads', folder, m.filename);
    fs.unlink(filePath, () => {});
  });
}

// GET /api/posts
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, tag, author } = req.query;
    const query = {};
    if (tag) query.tag = tag;
    if (author) query.author = author;

    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Post.countDocuments(query);
    res.json({ posts, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching posts.' });
  }
});

// GET /api/posts/:id
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name email bio');
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json({ post });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Post not found.' });
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/posts
router.post('/', protect, upload.array('media', 5), async (req, res) => {
  try {
    const { title, body, tag } = req.body;
    if (!title || title.trim().length < 3) {
      deleteFiles(req.files || []);
      return res.status(400).json({ message: 'Title must be at least 3 characters.' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const mediaArray = buildMediaArray(req.files, baseUrl);

    const post = await Post.create({
      title: title.trim(),
      body: body ? body.trim() : '',
      tag: tag || '',
      media: mediaArray,
      author: req.user._id,
    });

    await post.populate('author', 'name email');
    res.status(201).json({ message: 'Post created', post });
  } catch (error) {
    deleteFiles(req.files || []);
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Server error creating post.' });
  }
});

// PATCH /api/posts/:id
router.patch('/:id', protect, upload.array('media', 5), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    if (post.author.toString() !== req.user._id.toString()) {
      deleteFiles(req.files || []);
      return res.status(403).json({ message: 'Not authorized to edit this post.' });
    }

    const { title, body, tag, removeMedia } = req.body;
    if (title !== undefined) post.title = title.trim();
    if (body !== undefined) post.body = body.trim();
    if (tag !== undefined) post.tag = tag;

    if (removeMedia) {
      const toRemove = JSON.parse(removeMedia);
      const removed = post.media.filter(m => toRemove.includes(m.filename));
      deleteFiles(removed);
      post.media = post.media.filter(m => !toRemove.includes(m.filename));
    }

    if (req.files && req.files.length > 0) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const newMedia = buildMediaArray(req.files, baseUrl);
      post.media = [...post.media, ...newMedia];
    }

    await post.save();
    await post.populate('author', 'name email');
    res.json({ message: 'Post updated', post });
  } catch (error) {
    deleteFiles(req.files || []);
    if (error.name === 'CastError') return res.status(404).json({ message: 'Post not found.' });
    res.status(500).json({ message: 'Server error updating post.' });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    deleteFiles(post.media);
    await post.deleteOne();
    res.json({ message: 'Post deleted successfully.' });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'Post not found.' });
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;