import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, FormField, Input } from '../components/UI';
import toast from 'react-hot-toast';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email.includes('@')) e.email = 'Enter a valid email.';
    if (!form.password) e.password = 'Password is required.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});

    const result = await login(form.email, form.password);
    if (result.ok) {
      toast.success('Welcome back!');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{
        background: '#fff', border: '1.5px solid #ddd5c0', borderRadius: 12,
        padding: '2.5rem', width: '100%', maxWidth: 420,
        boxShadow: '0 1px 4px rgba(26,18,8,0.08)',
      }}>
        <h2 style={{ marginBottom: 4 }}>Welcome back</h2>
        <p style={{ color: '#8a7f6e', fontSize: 14, marginBottom: '2rem' }}>Sign in to continue writing</p>

        <form onSubmit={handleSubmit}>
          <FormField label="Email" error={errors.email}>
            <Input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              error={errors.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
          </FormField>

          <FormField label="Password" error={errors.password}>
            <Input
              type="password"
              placeholder="••••••••"
              value={form.password}
              error={errors.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </FormField>

          <Button type="submit" variant="primary" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
            Sign in
          </Button>
        </form>

        <hr style={{ border: 'none', borderTop: '1px solid #ddd5c0', margin: '1.5rem 0' }} />
        <p style={{ textAlign: 'center', fontSize: 14, color: '#8a7f6e' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#c9a84c', fontWeight: 500 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
