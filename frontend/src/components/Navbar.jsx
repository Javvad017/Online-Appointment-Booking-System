// src/components/Navbar.jsx — Main navigation bar

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import {
    FiCalendar, FiMenu, FiX, FiUser, FiLogOut,
    FiHome, FiSettings, FiShield, FiGrid,
} from 'react-icons/fi';

const Navbar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const NavLink = ({ to, icon: Icon, children }) => (
        <Link
            to={to}
            className={`nav-link ${isActive(to) ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
        >
            <Icon size={18} />
            <span>{children}</span>
        </Link>
    );

    return (
        <nav className="navbar">
            <div className="nav-container">
                <Link to="/" className="nav-brand">
                    <FiCalendar size={24} />
                    <span>BookMySlot</span>
                </Link>

                <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
                    {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                </button>

                <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
                    {user ? (
                        <>
                            {isAdmin ? (
                                <>
                                    <NavLink to="/admin" icon={FiGrid}>Dashboard</NavLink>
                                    <NavLink to="/admin/users" icon={FiUser}>Users</NavLink>
                                    <NavLink to="/admin/bookings" icon={FiCalendar}>Bookings</NavLink>
                                </>
                            ) : (
                                <>
                                    <NavLink to="/dashboard" icon={FiHome}>Dashboard</NavLink>
                                    <NavLink to="/book" icon={FiCalendar}>Book</NavLink>
                                    <NavLink to="/my-bookings" icon={FiGrid}>My Bookings</NavLink>
                                </>
                            )}
                            <NavLink to="/profile" icon={FiSettings}>Profile</NavLink>
                            {isAdmin && (
                                <span className="admin-badge">
                                    <FiShield size={14} /> Admin
                                </span>
                            )}
                            <button className="nav-btn logout-btn" onClick={handleLogout}>
                                <FiLogOut size={18} />
                                <span>Logout</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" icon={FiUser}>Login</NavLink>
                            <Link to="/register" className="nav-btn register-btn" onClick={() => setMobileOpen(false)}>
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
