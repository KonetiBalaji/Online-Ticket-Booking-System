import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

function Signup() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(`${form.firstName} ${form.lastName}`.trim(), form.email, form.password);
      alert('Signup successful');
      navigate('/login');
    } catch (err) {
      const msg = err?.response?.data?.detail
        || err?.response?.data?.email
        || err?.response?.data?.non_field_errors
        || err?.message
        || 'Sign up failed.';
      setError(Array.isArray(msg) ? msg.join(', ') : String(msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Sign Up</h2>
        {error && (
          <div className="alert error" role="alert" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div className="form-row">
            <input className="input" name="firstName" placeholder="First Name" onChange={handleChange} required />
          </div>
          <div className="form-row">
            <input className="input" name="lastName" placeholder="Last Name" onChange={handleChange} required />
          </div>
          <div className="form-row">
            <input className="input" name="email" placeholder="Email" type="email" onChange={handleChange} required />
          </div>
          <div className="form-row">
            <input className="input" name="phone" placeholder="Phone Number" type="tel" onChange={handleChange} required />
          </div>
          <div className="form-row">
            <input className="input" name="address" placeholder="Address" onChange={handleChange} required />
          </div>
          <div className="form-row">
            <input className="input" name="password" placeholder="Password" type="password" onChange={handleChange} required />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'Signing Up…' : 'Sign Up'}
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => navigate(-1)}>Back</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;
