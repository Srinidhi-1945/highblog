const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');

// GET /api/users/:id — public profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const posts = await Post.find({ author: user._id })
      .sort({ createdAt: -1 })
      .select('title tag createdAt readTime');

    res.json({ user: user.toPublicProfile(), posts });
  } catch (error) {
    if (error.name === 'CastError') return res.status(404).json({ message: 'User not found.' });
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
