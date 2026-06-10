import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('username') || null);
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  
  // Auth Form State
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/posts`);
      setPosts(res.data);
    } catch (err) {
      console.error("Error fetching posts", err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isRegister ? '/auth/register' : '/auth/login';
    const payload = isRegister ? { username, email, password } : { email, password };

    try {
      const res = await axios.post(`${API_BASE_URL}${endpoint}`, payload);
      if (isRegister) {
        alert("Registration complete! Please log in.");
        setIsRegister(false);
      } else {
        localStorage.setItem('username', res.data.username);
        setUser(res.data.username);
      }
    } catch (err) {
      alert(err.response?.data?.error || "Authentication failed");
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await axios.post(`${API_BASE_URL}/posts`, { username: user, content });
      setContent('');
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('username');
    setUser(null);
  };

  return (
    <div className="app-container">
      <h2>Social Media Platform</h2>
      
      {!user ? (
        <div className="auth-box">
          <h3>{isRegister ? "Create Account" : "Sign In"}</h3>
          <form onSubmit={handleAuth}>
            {isRegister && (
              <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
            )}
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
            <button type="submit">{isRegister ? "Sign Up" : "Log In"}</button>
          </form>
          <p style={{ cursor: 'pointer', color: '#1877f2' }} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? "Already have an account? Log In" : "Don't have an account? Sign Up"}
          </p>
        </div>
      ) : (
        <div>
          <div className="post-box">
            <p>Logged in as: <strong>{user}</strong> <span style={{color: 'red', cursor: 'pointer', marginLeft: '10px'}} onClick={handleLogout}>[Logout]</span></p>
            <form onSubmit={handleCreatePost}>
              <textarea placeholder="What's on your mind?" value={content} onChange={e => setContent(e.target.value)} required />
              <button type="submit">Share Post</button>
            </form>
          </div>
        </div>
      )}

      <div className="feed-box">
        <h3>Global Feed</h3>
        {posts.length === 0 ? <p>No posts yet.</p> : posts.map(post => (
          <div key={post._id} className="post">
            <h4>@{post.username}</h4>
            <p>{post.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}