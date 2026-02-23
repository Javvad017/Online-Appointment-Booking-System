// src/pages/Register.jsx — Registration page

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiPhone, FiUserPlus, FiEye, FiEyeOff } from 'react-icons/fi';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '', email: '', password: '', confirmPassword: '', phone: '',
    });
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirmPassword) {
            return toast.error('Passwords do not match');
        }
        setLoading(true);
        try {
            await register({
                name: form.name,
                email: form.email,
                password: form.password,
                phone: form.phone,
            });
            navigate('/login');
        } catch (err) {
            const msg = err.response?.data?.errors
                ? err.response.data.errors.map((e) => e.message).join(', ')
                : err.response?.data?.message || 'Registration failed';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

    return (
        <div className="auth-page">
            <div className="auth-card glass-card">
                <div className="auth-header">
                    <div className="auth-icon"><FiUserPlus size={28} /></div>
                    <h1>Create Account</h1>
                    <p>Start booking appointments in minutes</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <FiUser className="input-icon" />
                        <input id="reg-name" type="text" placeholder="Full Name" value={form.name}
                            onChange={update('name')} required />
                    </div>
                    <div className="input-group">
                        <FiMail className="input-icon" />
                        <input id="reg-email" type="email" placeholder="Email Address" value={form.email}
                            onChange={update('email')} required autoComplete="email" />
                    </div>
                    <div className="input-group">
                        <FiPhone className="input-icon" />
                        <input id="reg-phone" type="tel" placeholder="Phone (optional)" value={form.phone}
                            onChange={update('phone')} />
                    </div>
                    <div className="input-group">
                        <FiLock className="input-icon" />
                        <input id="reg-password" type={showPwd ? 'text' : 'password'} placeholder="Password"
                            value={form.password} onChange={update('password')} required minLength={8} />
                        <button type="button" className="pwd-toggle" onClick={() => setShowPwd(!showPwd)}>
                            {showPwd ? <FiEyeOff /> : <FiEye />}
                        </button>
                    </div>
                    <div className="input-group">
                        <FiLock className="input-icon" />
                        <input id="reg-confirm-password" type="password" placeholder="Confirm Password"
                            value={form.confirmPassword} onChange={update('confirmPassword')} required />
                    </div>

                    <p className="password-hint">
                        Min 8 chars • uppercase • lowercase • number • special character
                    </p>

                    <button id="reg-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? <span className="spinner-sm" /> : 'Create Account'}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login" className="text-link">Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
