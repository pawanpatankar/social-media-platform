import express from 'express';
import Post from '../models/Post.js';
import User from '../models/User.js'; // <-- Make sure to import your User model!

const router = express.Router();

// GET /api/posts: Retrieves global feed with author profile pictures attached
router.get('/', async (req, res) => {
  try {
    // 1. Fetch all posts sorted by newest first
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    
    // 2. Extract a list of unique usernames from the posts
    const usernames = [...new Set(posts.map(p => p.username))];
    
    // 3. Find those users in the database and grab their profilePic strings
    const users = await User.find({ username: { $in: usernames } }, 'username profilePic').lean();
    
    // 4. Create a quick lookup map: { "shalvi": "data:image/jpeg...", "Userbot": "..." }
    const userMap = {};
    users.forEach(u => {
      userMap[u.username] = u.profilePic || "https://placehold.co/150";
    });
    
    // 5. Attach the correct profilePic to each individual post
    const postsWithPics = posts.map(post => ({
      ...post,
      profilePic: userMap[post.username] || "https://placehold.co/150"
    }));

    res.status(200).json(postsWithPics);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch global feed" });
  }
});

export default router;