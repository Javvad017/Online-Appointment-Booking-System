// src/pages/VerifyEmail.jsx — Handle email verification link

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import authService from '../services/auth.service';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';

const VerifyEmail = () => {
    const { token } = useParams();
    const [status, setStatus] = useState('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verify = async () => {
            try {
                const { data } = await authService.verifyEmail(token);
                setStatus('success');
                setMessage(data.message);
            } catch (err) {
                setStatus('error');
                setMessage(err.response?.data?.message || 'Verification failed');
            }
        };
        verify();
    }, [token]);

    return (
        <div className="auth-page">
            <div className="auth-card glass-card" style={{ textAlign: 'center' }}>
                {status === 'loading' && (
                    <>
                        <div className="spinner" style={{ margin: '2rem auto' }} />
                        <p>Verifying your email...</p>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <FiCheckCircle size={64} style={{ color: 'var(--success)', margin: '1rem 0' }} />
                        <h2>Email Verified!</h2>
                        <p>{message}</p>
                        <Link to="/login" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
                            Go to Login
                        </Link>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <FiXCircle size={64} style={{ color: 'var(--danger)', margin: '1rem 0' }} />
                        <h2>Verification Failed</h2>
                        <p>{message}</p>
                        <Link to="/register" className="btn btn-outline" style={{ marginTop: '1.5rem' }}>
                            Register Again
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;
