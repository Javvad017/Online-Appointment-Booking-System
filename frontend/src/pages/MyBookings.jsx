// src/pages/MyBookings.jsx — User appointment history

import { useState, useEffect, useCallback } from 'react';
import bookingService from '../services/booking.service';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiXCircle, FiFilter, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ total: 0, pages: 1 });

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: 8 };
            if (filter) params.status = filter;
            const { data } = await bookingService.getMyBookings(params);
            setBookings(data.data);
            setMeta({ total: data.total, pages: data.pages });
        } catch {
            toast.error('Failed to load bookings');
        } finally { setLoading(false); }
    }, [page, filter]);

    useEffect(() => { fetchBookings(); }, [fetchBookings]);

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
        try {
            await bookingService.cancelBooking(id, 'Cancelled by user');
            toast.success('Appointment cancelled');
            fetchBookings();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to cancel');
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    });

    return (
        <div className="page-container">
            <h1 className="page-title"><FiCalendar /> My Appointments</h1>

            {/* Filter */}
            <div className="filter-bar">
                <FiFilter />
                {['', 'pending', 'approved', 'cancelled', 'completed'].map((f) => (
                    <button
                        key={f}
                        className={`filter-btn ${filter === f ? 'active' : ''}`}
                        onClick={() => { setFilter(f); setPage(1); }}
                    >
                        {f || 'All'}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="spinner" style={{ margin: '3rem auto' }} />
            ) : bookings.length === 0 ? (
                <div className="empty-state section-card">
                    <FiCalendar size={48} />
                    <p>No appointments found</p>
                </div>
            ) : (
                <>
                    <div className="bookings-table-wrap">
                        <table className="bookings-table">
                            <thead>
                                <tr>
                                    <th>Service</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map((b) => (
                                    <tr key={b._id}>
                                        <td className="td-service">{b.service}</td>
                                        <td>{formatDate(b.date)}</td>
                                        <td><FiClock size={14} /> {b.time}</td>
                                        <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                                        <td>
                                            {['pending', 'approved'].includes(b.status) && (
                                                <button className="btn-icon danger" onClick={() => handleCancel(b._id)} title="Cancel">
                                                    <FiXCircle />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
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

export default MyBookings;
