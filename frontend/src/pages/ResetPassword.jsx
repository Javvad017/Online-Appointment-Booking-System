// src/pages/ResetPassword.jsx — Set new password via token

import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import authService from '../services/auth.service';
import toast from 'react-hot-toast';
import { FiLock, FiKey, FiEye, FiEyeOff } from 'react-icons/fi';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) return toast.error('Passwords do not match');
        setLoading(true);
        try {
            await authService.resetPassword(token, password);
            toast.success('Password reset successful! Please login.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Reset failed. Link may be expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card glass-card">
                <div className="auth-header">
                    <div className="auth-icon"><FiKey size={28} /></div>
                    <h1>Reset Password</h1>
                    <p>Enter your new password below</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <FiLock className="input-icon" />
                        <input type={showPwd ? 'text' : 'password'} placeholder="New Password"
                            value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
                        <button type="button" className="pwd-toggle" onClick={() => setShowPwd(!showPwd)}>
                            {showPwd ? <FiEyeOff /> : <FiEye />}
                        </button>
                    </div>
                    <div className="input-group">
                        <FiLock className="input-icon" />
                        <input type="password" placeholder="Confirm Password"
                            value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? <span className="spinner-sm" /> : 'Reset Password'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
