const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  url: { type: String, required: true },
  type: { type: String, enum: ['image', 'video'], required: true },
  filename: { type: String, required: true },
  originalName: { type: String },
  size: { type: Number },
}, { _id: false });

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    body: {
      type: String,
      default: '',
    },
    tag: {
      type: String,
      enum: ['Story', 'Essay', 'Technology', 'Travel', 'Life', 'Opinion', 'Poetry', 'Other', ''],
      default: '',
    },
    media: {
      type: [mediaSchema],
      default: [],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    readTime: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

postSchema.pre('save', function (next) {
  const wordsPerMinute = 200;
  const wordCount = this.body ? this.body.trim().split(/\s+/).filter(Boolean).length : 0;
  this.readTime = Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  next();
});

postSchema.index({ title: 'text', body: 'text' });
postSchema.index({ author: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);