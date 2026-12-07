// App.js - Main React Application
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [members, setMembers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  // Member form state
  const [memberForm, setMemberForm] = useState({
    name: '',
    age: '',
    parentName: '',
    phone: '',
    email: '',
    address: '',
    class: '',
    registerDate: new Date().toISOString().split('T')[0]
  });
  const [memberPhoto, setMemberPhoto] = useState(null);

  // Post form state
  const [postForm, setPostForm] = useState({
    title: '',
    content: '',
    image: '📖'
  });

  // Fetch data
  useEffect(() => {
    fetchMembers();
    fetchPosts();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await axios.get(`${API_URL}/members`);
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_URL}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  // Member CRUD operations
  const handleMemberSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(memberForm).forEach(key => {
      formData.append(key, memberForm[key]);
    });
    if (memberPhoto) {
      formData.append('photo', memberPhoto);
    }

    try {
      await axios.post(`${API_URL}/members`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchMembers();
      setMemberForm({
        name: '',
        age: '',
        parentName: '',
        phone: '',
        email: '',
        address: '',
        class: '',
        registerDate: new Date().toISOString().split('T')[0]
      });
      setMemberPhoto(null);
    } catch (error) {
      console.error('Error adding member:', error);
      alert('Failed to add member');
    }
  };

  const deleteMember = async (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) {
      try {
        await axios.delete(`${API_URL}/members/${id}`);
        fetchMembers();
      } catch (error) {
        console.error('Error deleting member:', error);
      }
    }
  };

  // Post CRUD operations (admin only)
  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      alert('Please login as admin first');
      return;
    }

    try {
      await axios.post(`${API_URL}/posts`, {
        ...postForm,
        adminPassword
      });
      fetchPosts();
      setPostForm({ title: '', content: '', image: '📖' });
    } catch (error) {
      console.error('Error adding post:', error);
      alert('Failed to add post');
    }
  };

  const deletePost = async (id) => {
    if (!isAdmin) {
      alert('Please login as admin first');
      return;
    }
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`${API_URL}/posts/${id}`, {
          data: { adminPassword }
        });
        fetchPosts();
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const handleAdminLogin = () => {
    if (adminPassword === 'graceway2026') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      alert('Admin logged in successfully!');
    } else {
      alert('Invalid password');
    }
  };

  return (
    <div className="App">
      <header className="header">
        <div className="container">
          <div className="logo">
            <h1><i className="fas fa-church"></i> Graceway <span>Kids</span></h1>
          </div>
          <nav className="nav-links">
            <button onClick={() => setActiveTab('posts')} className={activeTab === 'posts' ? 'active' : ''}>
              <i className="fas fa-newspaper"></i> Posts
            </button>
            <button onClick={() => setActiveTab('members')} className={activeTab === 'members' ? 'active' : ''}>
              <i className="fas fa-users"></i> Members
            </button>
            <button onClick={() => setActiveTab('register')} className={activeTab === 'register' ? 'active' : ''}>
              <i className="fas fa-user-plus"></i> Register
            </button>
            {!isAdmin ? (
              <button onClick={() => setShowAdminLogin(!showAdminLogin)} className="admin-btn">
                <i className="fas fa-user-shield"></i> Admin Login
              </button>
            ) : (
              <span className="admin-badge">👑 Admin</span>
            )}
          </nav>
        </div>
      </header>

      {showAdminLogin && !isAdmin && (
        <div className="admin-login-modal">
          <div className="modal-content">
            <h3>Admin Login</h3>
            <input
              type="password"
              placeholder="Enter admin password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={handleAdminLogin}>Login</button>
              <button onClick={() => setShowAdminLogin(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {activeTab === 'posts' && (
          <div className="posts-section">
            <h2><i className="fas fa-newspaper"></i> Community Posts</h2>
            {posts.length === 0 ? (
              <div className="empty-state">No posts yet. Admin can add posts.</div>
            ) : (
              <div className="posts-grid">
                {posts.map(post => (
                  <div key={post.id} className="post-card">
                    <div className="post-image">{post.image}</div>
                    <h3>{post.title}</h3>
                    <p>{post.content}</p>
                    <div className="post-meta">
                      <span>{post.date}</span>
                      {isAdmin && (
                        <button onClick={() => deletePost(post.id)} className="delete-btn">
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="members-section">
            <h2><i className="fas fa-users"></i> Member Directory</h2>
            <div className="members-grid">
              {members.map(member => (
                <div key={member.id} className="member-card">
                  <div className="member-photo">
                    {member.photo ? (
                      <img src={`http://localhost:5000${member.photo}`} alt={member.name} />
                    ) : (
                      <i className="fas fa-user-circle"></i>
                    )}
                  </div>
                  <h4>{member.name}</h4>
                  <p><i className="fas fa-user"></i> Parent: {member.parentName}</p>
                  <p><i className="fas fa-calendar"></i> Age: {member.age}</p>
                  <p><i className="fas fa-phone"></i> {member.phone}</p>
                  <p><i className="fas fa-envelope"></i> {member.email}</p>
                  <p><i className="fas fa-book"></i> Class: {member.class}</p>
                  <p><i className="fas fa-calendar-plus"></i> Registered: {member.registerDate}</p>
                  {isAdmin && (
                    <button onClick={() => deleteMember(member.id)} className="delete-btn">
                      <i className="fas fa-trash"></i> Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'register' && (
          <div className="register-section">
            <h2><i className="fas fa-user-plus"></i> Register New Member</h2>
            <form onSubmit={handleMemberSubmit} className="register-form">
              <div className="form-group">
                <label>Child's Name *</label>
                <input
                  type="text"
                  required
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({...memberForm, name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  value={memberForm.age}
                  onChange={(e) => setMemberForm({...memberForm, age: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Parent/Guardian Name *</label>
                <input
                  type="text"
                  required
                  value={memberForm.parentName}
                  onChange={(e) => setMemberForm({...memberForm, parentName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={memberForm.phone}
                  onChange={(e) => setMemberForm({...memberForm, phone: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={memberForm.email}
                  onChange={(e) => setMemberForm({...memberForm, email: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={memberForm.address}
                  onChange={(e) => setMemberForm({...memberForm, address: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Class</label>
                <select
                  value={memberForm.class}
                  onChange={(e) => setMemberForm({...memberForm, class: e.target.value})}
                >
                  <option value="">Select Class</option>
                  <option value="Little Lambs (3-5)">Little Lambs (3-5)</option>
                  <option value="Explorers (1-3)">Explorers (1-3)</option>
                  <option value="Pathfinders (4-6)">Pathfinders (4-6)</option>
                  <option value="Youth Connect (7+)">Youth Connect (7+)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Registration Date</label>
                <input
                  type="date"
                  value={memberForm.registerDate}
                  onChange={(e) => setMemberForm({...memberForm, registerDate: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Photo (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setMemberPhoto(e.target.files[0])}
                />
              </div>
              <button type="submit" className="submit-btn">
                <i className="fas fa-save"></i> Register Member
              </button>
            </form>
          </div>
        )}
      </div>

      <footer className="footer">
        <div className="container">
          <p>© 2026 Graceway Sunday School</p>
          <div className="footer-links">
            <a href="#"><i className="fas fa-envelope"></i> Contact</a>
            <a href="#"><i className="fas fa-calendar"></i> Events</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;