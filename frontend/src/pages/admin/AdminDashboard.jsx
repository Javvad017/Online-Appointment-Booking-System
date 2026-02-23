// src/pages/admin/AdminDashboard.jsx — Admin analytics dashboard

import { useState, useEffect } from 'react';
import adminService from '../../services/admin.service';
import { FiUsers, FiCalendar, FiClock, FiCheckCircle, FiXCircle, FiTrendingUp } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PIE_COLORS = ['#6366f1', '#22c55e', '#ef4444', '#f59e0b'];

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await adminService.getStats();
                setStats(data.data);
            } catch { } finally { setLoading(false); }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="page-container"><div className="spinner" style={{ margin: '4rem auto' }} /></div>;
    if (!stats) return <div className="page-container"><p>Failed to load stats</p></div>;

    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const chartData = stats.monthlyTrend.map((m) => ({
        name: monthLabels[(m._id.month - 1) % 12],
        bookings: m.count,
    }));

    const pieData = [
        { name: 'Pending', value: stats.appointments.pending },
        { name: 'Approved', value: stats.appointments.approved },
        { name: 'Cancelled', value: stats.appointments.cancelled },
        { name: 'Completed', value: stats.appointments.completed },
    ].filter((d) => d.value > 0);

    return (
        <div className="page-container">
            <h1 className="page-title"><FiTrendingUp /> Admin Dashboard</h1>

            {/* Stat Cards */}
            <div className="stats-grid admin-stats">
                <div className="stat-card primary">
                    <FiUsers size={28} />
                    <div className="stat-number">{stats.users.total}</div>
                    <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card info">
                    <FiCalendar size={28} />
                    <div className="stat-number">{stats.appointments.total}</div>
                    <div className="stat-label">Total Bookings</div>
                </div>
                <div className="stat-card warning">
                    <FiClock size={28} />
                    <div className="stat-number">{stats.appointments.pending}</div>
                    <div className="stat-label">Pending</div>
                </div>
                <div className="stat-card success">
                    <FiCheckCircle size={28} />
                    <div className="stat-number">{stats.appointments.today}</div>
                    <div className="stat-label">Today's Appts</div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="charts-grid">
                <div className="section-card">
                    <h3>Monthly Booking Trend</h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff' }} />
                            <Bar dataKey="bookings" fill="#6366f1" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="section-card">
                    <h3>Status Breakdown</h3>
                    {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                                    outerRadius={100} innerRadius={55} paddingAngle={4} label>
                                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8, color: '#fff' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p style={{ textAlign: 'center', padding: '3rem' }}>No data yet</p>
                    )}
                </div>
            </div>

            {/* Service Popularity */}
            <div className="section-card">
                <h3>Popular Services</h3>
                <div className="service-bars">
                    {stats.serviceStats.map((s, i) => {
                        const max = stats.serviceStats[0]?.count || 1;
                        return (
                            <div key={i} className="service-bar-row">
                                <span className="service-name">{s._id}</span>
                                <div className="bar-wrap">
                                    <div className="bar-fill" style={{ width: `${(s.count / max) * 100}%` }} />
                                </div>
                                <span className="bar-count">{s.count}</span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Recent Users */}
            <div className="section-card">
                <h3>Recent Users</h3>
                <div className="bookings-list">
                    {stats.users.recent.map((u) => (
                        <div key={u._id} className="booking-card">
                            <div className="booking-left">
                                <div className="avatar-sm">{u.name.charAt(0).toUpperCase()}</div>
                                <div>
                                    <h4>{u.name}</h4>
                                    <p className="booking-meta">{u.email}</p>
                                </div>
                            </div>
                            <span className={`status-badge ${u.isVerified ? 'approved' : 'pending'}`}>
                                {u.isVerified ? 'Verified' : 'Unverified'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
