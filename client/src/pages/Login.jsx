
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ArrowRight,
  UserRound,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await login({
      ...formData,
      role: selectedRole,
    });

    if (result.success) {
      navigate(selectedRole === 'admin' ? '/admin' : '/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          Shop<span>Sphere.</span>
        </Link>

        <p className="auth-eyebrow">WELCOME BACK</p>

        <h1>Sign in to your account</h1>

        <p className="auth-description">
          Discover something beautiful today.
        </p>

        {/* ACCOUNT TYPE SELECTOR */}
        <div className="auth-role-selector">
          <button
            type="button"
            className={`auth-role-option ${
              selectedRole === 'customer' ? 'active' : ''
            }`}
            onClick={() => {
              setSelectedRole('customer');
              setError('');
            }}
          >
            <UserRound size={18} />
            <span>Customer</span>
          </button>

          <button
            type="button"
            className={`auth-role-option ${
              selectedRole === 'admin' ? 'active' : ''
            }`}
            onClick={() => {
              setSelectedRole('admin');
              setError('');
            }}
          >
            <ShieldCheck size={18} />
            <span>Admin</span>
          </button>
        </div>

        <p className="auth-role-description">
          {selectedRole === 'admin'
            ? 'Sign in with your administrator account.'
            : 'Sign in to continue shopping with ShopSphere.'}
        </p>

        {error && <p className="auth-error">{error}</p>}

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? 'Signing In...'
              : selectedRole === 'admin'
                ? 'Sign In as Admin'
                : 'Sign In as Customer'}

            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
