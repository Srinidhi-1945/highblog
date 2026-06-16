import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Feed from './pages/Feed';
import Login from './pages/Login';
import Register from './pages/Register';
import PostView from './pages/PostView';
import PostEditor from './pages/PostEditor';
import MyPosts from './pages/MyPosts';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 14,
              background: '#1a1208',
              color: '#fff',
              borderRadius: 8,
            },
            success: { style: { background: '#2d7a4f' } },
            error:   { style: { background: '#c0392b' } },
          }}
        />
        <Navbar />
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/post/:id" element={<PostView />} />
          <Route path="/new" element={<ProtectedRoute><PostEditor /></ProtectedRoute>} />
          <Route path="/edit/:id" element={<ProtectedRoute><PostEditor /></ProtectedRoute>} />
          <Route path="/my-posts" element={<ProtectedRoute><MyPosts /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
