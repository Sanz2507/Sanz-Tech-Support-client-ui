import React, { useState } from 'react';
import { Link } from 'react-router-dom';

// The forgot-password form will POST to the configured endpoint.
// To configure the API base URL set REACT_APP_API_BASE in your environment (.env):
// REACT_APP_API_BASE=https://api.example.com
// The request will be sent to `${REACT_APP_API_BASE}/auth/forgot-password` if set,
// otherwise it will POST to the relative path `/auth/forgot-password`.

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ sent: false, loading: false, error: '' });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ sent: false, loading: true, error: '' });

    const API_BASE = process.env.REACT_APP_API_BASE || '';
    const endpoint = `${API_BASE}/auth/forgot-password`;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        // try to parse error message from server
        let msg = 'Failed to send reset link. Please try again.';
        try {
          const data = await res.json();
          if (data && data.message) msg = data.message;
        } catch (e) {
          // ignore parse errors
        }
        setStatus({ sent: false, loading: false, error: msg });
        return;
      }

      // success
      setStatus({ sent: true, loading: false, error: '' });
    } catch (err) {
      setStatus({ sent: false, loading: false, error: 'Network error. Please try again.' });
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="logo-wrapper">
          <div className="logo-circle">TS</div>
          <div className="brand">TechSupport <span className="brand-sub">Dashboard</span></div>
        </div>

        <h2 className="welcome">Reset your password</h2>
        <p className="muted">Enter your account email and we'll send reset instructions.</p>

        {status.sent ? (
          <div className="demo-box" role="status" aria-live="polite">
            If an account exists for <strong>{email}</strong> you'll receive reset instructions shortly.
            <div style={{ marginBlockStart: 10 }}>
              <Link to="/login">Back to sign in</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="login-form" noValidate>
            {status.error && <div className="error" role="alert">{status.error}</div>}

            <label className="input-label">Email</label>
            <div className="form-group">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                aria-required="true"
              />
            </div>

            <button className="primary-btn" type="submit" disabled={status.loading}>
              {status.loading ? 'Sending…' : 'Send reset link'}
            </button>

            <div style={{ marginBlockStart: 12 }}>
              <Link to="/login">Back to sign in</Link>
            </div>
          </form>
        )}

        <div style={{ marginBlockStart: 12, fontSize: 12, color: '#475569' }}>
          Endpoint used: <code>{process.env.REACT_APP_API_BASE ? `${process.env.REACT_APP_API_BASE}/auth/forgot-password` : '/auth/forgot-password'}</code>
        </div>
      </div>
    </div>
  );
}
