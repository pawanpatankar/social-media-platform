import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  username: { type: String, required: true },
  content: { type: String, required: true },
  likes: { type: Array, default: [] }
}, { timestamps: true });

export default mongoose.model('Post', PostSchema);