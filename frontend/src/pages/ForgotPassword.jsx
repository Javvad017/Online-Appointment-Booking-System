// src/pages/ForgotPassword.jsx — Request password reset

import { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/auth.service';
import toast from 'react-hot-toast';
import { FiMail, FiSend, FiArrowLeft } from 'react-icons/fi';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await authService.forgotPassword(email);
            setSent(true);
            toast.success('Reset link sent! Check your inbox.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send reset email');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card glass-card">
                <div className="auth-header">
                    <div className="auth-icon"><FiSend size={28} /></div>
                    <h1>Forgot Password</h1>
                    <p>Enter your email to receive a reset link</p>
                </div>

                {sent ? (
                    <div className="success-message">
                        <p>✅ If an account with <strong>{email}</strong> exists, a reset link has been sent.</p>
                        <p>Check your inbox and spam folder.</p>
                        <Link to="/login" className="btn btn-outline btn-full" style={{ marginTop: '1rem' }}>
                            <FiArrowLeft /> Back to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-group">
                            <FiMail className="input-icon" />
                            <input
                                id="forgot-email"
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button id="forgot-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? <span className="spinner-sm" /> : 'Send Reset Link'}
                        </button>
                        <Link to="/login" className="text-link" style={{ textAlign: 'center', display: 'block', marginTop: '1rem' }}>
                            <FiArrowLeft /> Back to Login
                        </Link>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
