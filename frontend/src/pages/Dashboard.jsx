// src/pages/Dashboard.jsx — User dashboard

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import bookingService from '../services/booking.service';
import { FiCalendar, FiClock, FiCheckCircle, FiXCircle, FiPlus } from 'react-icons/fi';

const Dashboard = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecent = async () => {
            try {
                const { data } = await bookingService.getMyBookings({ limit: 5 });
                setBookings(data.data);
            } catch { } finally { setLoading(false); }
        };
        fetchRecent();
    }, []);

    const statusIcon = (s) => {
        switch (s) {
            case 'approved': return <FiCheckCircle className="status-icon approved" />;
            case 'cancelled': return <FiXCircle className="status-icon cancelled" />;
            case 'completed': return <FiCheckCircle className="status-icon completed" />;
            default: return <FiClock className="status-icon pending" />;
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric',
    });

    return (
        <div className="page-container">
            <div className="dashboard-header">
                <div>
                    <h1>Welcome, {user?.name?.split(' ')[0]} 👋</h1>
                    <p className="subtitle">Here's your appointment overview</p>
                </div>
                <Link to="/book" className="btn btn-primary">
                    <FiPlus /> Book Appointment
                </Link>
            </div>

            {/* Quick Stats */}
            <div className="stats-grid">
                {['pending', 'approved', 'cancelled', 'completed'].map((status) => {
                    const count = bookings.filter((b) => b.status === status).length;
                    return (
                        <div key={status} className={`stat-card ${status}`}>
                            <div className="stat-number">{count}</div>
                            <div className="stat-label">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Bookings */}
            <div className="section-card">
                <div className="section-header">
                    <h2><FiCalendar /> Recent Appointments</h2>
                    <Link to="/my-bookings" className="text-link">View All →</Link>
                </div>
                {loading ? (
                    <div className="spinner" style={{ margin: '2rem auto' }} />
                ) : bookings.length === 0 ? (
                    <div className="empty-state">
                        <FiCalendar size={48} />
                        <p>No appointments yet</p>
                        <Link to="/book" className="btn btn-outline">Book Your First Appointment</Link>
                    </div>
                ) : (
                    <div className="bookings-list">
                        {bookings.map((b) => (
                            <div key={b._id} className="booking-card">
                                <div className="booking-left">
                                    {statusIcon(b.status)}
                                    <div>
                                        <h4>{b.service}</h4>
                                        <p className="booking-meta">
                                            {formatDate(b.date)} at {b.time}
                                        </p>
                                    </div>
                                </div>
                                <span className={`status-badge ${b.status}`}>{b.status}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
