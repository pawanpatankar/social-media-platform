import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Change this to your AWS EC2 Public IP when deploying to production
const API_BASE_URL = 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('username') || null);
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  
  // Profile Management State
  const [bio, setBio] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [showProfileEdit, setShowProfileEdit] = useState(false);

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

  // NEW: Convert system file to Base64 String
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (limit to roughly 2MB to prevent DB bloating)
      if (file.size > 2 * 1024 * 1024) {
        alert("Please select an image smaller than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        // This converts the image file into a Base64 string
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/auth/profile`, { username: user, bio, profilePic });
      alert("Profile updated successfully!");
      setShowProfileEdit(false);
    } catch (err) {
      alert("Failed to update profile");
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
      <h2 style={{ textAlign: 'center', color: '#1877f2' }}>EchoMateLite</h2>
      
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
            <p>Logged in as: <strong>{user}</strong> 
              <span style={{color: '#1877f2', cursor: 'pointer', marginLeft: '15px'}} onClick={() => setShowProfileEdit(!showProfileEdit)}>
                [Edit Profile]
              </span>
              <span style={{color: 'red', cursor: 'pointer', marginLeft: '15px'}} onClick={handleLogout}>
                [Logout]
              </span>
            </p>

            {showProfileEdit && (
              <form onSubmit={handleUpdateProfile} style={{ border: '1px dashed #ccc', padding: '10px', marginBottom: '15px', borderRadius: '4px' }}>
                <h4>Manage Profile</h4>
                
                {/* NEW: Native File Picker for Images */}
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '5px', color: '#555' }}>
                  Upload Profile Picture:
                </label>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  style={{ border: 'none', padding: '5px 0' }}
                />

                {/* Optional: Show a tiny preview of the selected image before saving */}
                {profilePic && (
                  <div style={{ margin: '10px 0' }}>
                    <img src={profilePic} alt="Preview" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #1877f2' }} />
                  </div>
                )}

                <textarea placeholder="Tell us about yourself (Bio)" value={bio} onChange={e => setBio(e.target.value)} />
                <button type="submit" style={{ backgroundColor: '#42b72a' }}>Save Profile</button>
              </form>
            )}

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
          <div key={post._id} className="post" style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
            <div style={{ paddingTop: '10px' }}>
              <div style={{ fontWeight: 'bold', color: '#1877f2' }}>@{post.username}</div>
              <p>{post.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}