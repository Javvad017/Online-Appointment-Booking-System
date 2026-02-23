// src/pages/Profile.jsx — Profile settings

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/auth.service';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiSave, FiLock, FiShield } from 'react-icons/fi';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [tab, setTab] = useState('profile');
    const [profile, setProfile] = useState({ name: '', phone: '' });
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) setProfile({ name: user.name || '', phone: user.phone || '' });
    }, [user]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await authService.updateProfile(profile);
            updateUser(data.data);
            toast.success('Profile updated');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally { setLoading(false); }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
        setLoading(true);
        try {
            await authService.changePassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });
            toast.success('Password changed');
            setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Password change failed');
        } finally { setLoading(false); }
    };

    return (
        <div className="page-container">
            <h1 className="page-title"><FiUser /> Profile Settings</h1>

            <div className="profile-layout">
                {/* Sidebar */}
                <div className="profile-sidebar glass-card">
                    <div className="avatar-circle">{user?.name?.charAt(0)?.toUpperCase()}</div>
                    <h3>{user?.name}</h3>
                    <p className="subtle">{user?.email}</p>
                    <span className={`role-badge ${user?.role}`}>
                        <FiShield size={14} /> {user?.role}
                    </span>
                </div>

                {/* Content */}
                <div className="profile-content glass-card">
                    <div className="tab-bar">
                        <button className={`tab ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
                            <FiUser /> Profile
                        </button>
                        <button className={`tab ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>
                            <FiLock /> Security
                        </button>
                    </div>

                    {tab === 'profile' && (
                        <form onSubmit={handleProfileUpdate} className="profile-form">
                            <div className="form-group">
                                <label><FiUser /> Full Name</label>
                                <input type="text" value={profile.name}
                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label><FiMail /> Email</label>
                                <input type="email" value={user?.email || ''} disabled className="disabled-input" />
                            </div>
                            <div className="form-group">
                                <label><FiPhone /> Phone</label>
                                <input type="tel" value={profile.phone}
                                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? <span className="spinner-sm" /> : <><FiSave /> Save Changes</>}
                            </button>
                        </form>
                    )}

                    {tab === 'security' && (
                        <form onSubmit={handlePasswordChange} className="profile-form">
                            <div className="form-group">
                                <label>Current Password</label>
                                <input type="password" value={passwords.currentPassword}
                                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>New Password</label>
                                <input type="password" value={passwords.newPassword}
                                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required minLength={8} />
                            </div>
                            <div className="form-group">
                                <label>Confirm New Password</label>
                                <input type="password" value={passwords.confirm}
                                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} required />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? <span className="spinner-sm" /> : <><FiLock /> Change Password</>}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
