// src/pages/admin/AdminBookings.jsx — Manage all appointments

import { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/admin.service';
import toast from 'react-hot-toast';
import {
    FiCalendar, FiFilter, FiChevronLeft, FiChevronRight,
    FiCheck, FiX, FiDownload, FiClock,
} from 'react-icons/fi';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ total: 0, pages: 1 });

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: 15 };
            if (filter) params.status = filter;
            if (dateFilter) params.date = dateFilter;
            const { data } = await adminService.getBookings(params);
            setBookings(data.data);
            setMeta({ total: data.total, pages: data.pages });
        } catch {
            toast.error('Failed to load bookings');
        } finally { setLoading(false); }
    }, [page, filter, dateFilter]);

    useEffect(() => { fetchBookings(); }, [fetchBookings]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await adminService.updateStatus(id, { status });
            toast.success(`Booking ${status}`);
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
    };

    const handleExport = async () => {
        try {
            const params = {};
            if (filter) params.status = filter;
            if (dateFilter) { params.from = dateFilter; params.to = dateFilter; }
            const { data } = await adminService.exportBookings(params);

            // Convert to CSV
            if (!data.data.length) return toast.error('No data to export');
            const headers = Object.keys(data.data[0]);
            const csv = [
                headers.join(','),
                ...data.data.map((r) => headers.map((h) => `"${(r[h] || '').toString().replace(/"/g, '""')}"`).join(',')),
            ].join('\n');

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success('Report exported!');
        } catch {
            toast.error('Export failed');
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    });

    return (
        <div className="page-container">
            <div className="page-header-row">
                <h1 className="page-title"><FiCalendar /> Manage Bookings</h1>
                <button className="btn btn-outline" onClick={handleExport}>
                    <FiDownload /> Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="filter-bar">
                <FiFilter />
                {['', 'pending', 'approved', 'cancelled', 'completed'].map((f) => (
                    <button key={f} className={`filter-btn ${filter === f ? 'active' : ''}`}
                        onClick={() => { setFilter(f); setPage(1); }}>
                        {f || 'All'}
                    </button>
                ))}
                <input type="date" className="date-filter-input" value={dateFilter}
                    onChange={(e) => { setDateFilter(e.target.value); setPage(1); }} />
                {dateFilter && (
                    <button className="btn-icon" onClick={() => setDateFilter('')} title="Clear date">
                        <FiX />
                    </button>
                )}
            </div>

            <p className="result-count">{meta.total} bookings found</p>

            {loading ? (
                <div className="spinner" style={{ margin: '3rem auto' }} />
            ) : bookings.length === 0 ? (
                <div className="empty-state section-card">
                    <FiCalendar size={48} />
                    <p>No bookings found</p>
                </div>
            ) : (
                <>
                    <div className="bookings-table-wrap">
                        <table className="bookings-table admin-bookings">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Service</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map((b) => (
                                    <tr key={b._id}>
                                        <td>
                                            <div>
                                                <strong>{b.userId?.name || 'N/A'}</strong>
                                                <br />
                                                <span className="subtle" style={{ fontSize: '0.8rem' }}>{b.userId?.email}</span>
                                            </div>
                                        </td>
                                        <td>{b.service}</td>
                                        <td>{formatDate(b.date)}</td>
                                        <td><FiClock size={14} /> {b.time}</td>
                                        <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                                        <td>
                                            <div className="action-btns">
                                                {b.status === 'pending' && (
                                                    <>
                                                        <button className="btn-icon success" onClick={() => handleStatusUpdate(b._id, 'approved')} title="Approve">
                                                            <FiCheck />
                                                        </button>
                                                        <button className="btn-icon danger" onClick={() => handleStatusUpdate(b._id, 'cancelled')} title="Reject">
                                                            <FiX />
                                                        </button>
                                                    </>
                                                )}
                                                {b.status === 'approved' && (
                                                    <button className="btn-icon success" onClick={() => handleStatusUpdate(b._id, 'completed')} title="Complete">
                                                        <FiCheck />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {meta.pages > 1 && (
                        <div className="pagination">
                            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                                <FiChevronLeft />
                            </button>
                            <span>Page {page} of {meta.pages}</span>
                            <button onClick={() => setPage((p) => Math.min(meta.pages, p + 1))} disabled={page === meta.pages}>
                                <FiChevronRight />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminBookings;
