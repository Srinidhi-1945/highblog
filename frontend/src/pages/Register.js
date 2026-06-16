import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, FormField, Input } from '../components/UI';
import toast from 'react-hot-toast';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';
    if (!form.email.includes('@')) e.email = 'Enter a valid email.';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});

    const result = await register(form.name, form.email, form.password);
    if (result.ok) {
      toast.success('Account created! Welcome to Inkwell.');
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
        <h2 style={{ marginBottom: 4 }}>Join Inkwell</h2>
        <p style={{ color: '#8a7f6e', fontSize: 14, marginBottom: '2rem' }}>Create your account to start publishing</p>

        <form onSubmit={handleSubmit}>
          <FormField label="Full Name" error={errors.name}>
            <Input
              type="text"
              placeholder="Jane Doe"
              value={form.name}
              error={errors.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </FormField>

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
              placeholder="at least 6 characters"
              value={form.password}
              error={errors.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </FormField>

          <Button type="submit" variant="primary" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
            Create account
          </Button>
        </form>

        <hr style={{ border: 'none', borderTop: '1px solid #ddd5c0', margin: '1.5rem 0' }} />
        <p style={{ textAlign: 'center', fontSize: 14, color: '#8a7f6e' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#c9a84c', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
