import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      alert('Login successful');
      navigate('/events');
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.message || 'Login failed';
      alert(String(msg));
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Login</h2>
        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          <div className="form-row">
            <input className="input" name="email" placeholder="Email" type="email" onChange={handleChange} required />
          </div>
          <div className="form-row">
            <input className="input" name="password" placeholder="Password" type="password" onChange={handleChange} required />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn" type="submit">Login</button>
            <button className="btn btn-secondary" type="button" onClick={() => navigate(-1)}>Back</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
