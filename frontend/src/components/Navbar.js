import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar, Button } from './UI';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully.');
    navigate('/login');
  };

  const navLink = (path, label) => {
    const active = location.pathname === path;
    return (
      <Link
        to={path}
        style={{
          fontSize: 14, fontWeight: 500,
          color: active ? '#1a1208' : '#8a7f6e',
          borderBottom: active ? '2px solid #c9a84c' : '2px solid transparent',
          paddingBottom: 2, transition: 'all .15s',
        }}
      >
        {label}
      </Link>
    );
  };

  return (
    <header style={{
      background: '#fff', borderBottom: '1.5px solid #ddd5c0',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{
        maxWidth: 1050, margin: '0 auto', padding: '0 1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 62,
      }}>
        {/* Logo */}
        <Link to="/" style={{ fontFamily: "'Lora',serif", fontSize: '1.4rem', color: '#1a1208' }}>
          The <span style={{ color: '#c9a84c' }}>HighBlog</span>
        </Link>

        {/* Nav links */}
        {user && (
          <nav style={{ display: 'flex', gap: 24 }}>
            {navLink('/', 'All Stories')}
            {navLink('/my-posts', 'My Posts')}
          </nav>
        )}

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <>
              <Button variant="gold" size="sm" onClick={() => navigate('/new')}>
                + New Post
              </Button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar name={user.name} size={34} />
                <span style={{ fontSize: 13, color: '#8a7f6e', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>Sign out</Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => navigate('/login')}>Sign in</Button>
              <Button variant="gold" size="sm" onClick={() => navigate('/register')}>Register</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
