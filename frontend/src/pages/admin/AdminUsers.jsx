// src/pages/admin/AdminUsers.jsx — Manage users

import { useState, useEffect, useCallback } from 'react';
import adminService from '../../services/admin.service';
import toast from 'react-hot-toast';
import {
    FiUsers, FiSearch, FiChevronLeft, FiChevronRight,
    FiEdit, FiTrash2, FiCheck, FiX, FiShield,
} from 'react-icons/fi';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ total: 0, pages: 1 });
    const [editing, setEditing] = useState(null);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, limit: 15 };
            if (search) params.search = search;
            const { data } = await adminService.getUsers(params);
            setUsers(data.data);
            setMeta({ total: data.total, pages: data.pages });
        } catch {
            toast.error('Failed to load users');
        } finally { setLoading(false); }
    }, [page, search]);

    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    const handleToggleActive = async (id, isActive) => {
        try {
            await adminService.updateUser(id, { isActive: !isActive });
            toast.success(`User ${isActive ? 'deactivated' : 'activated'}`);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
    };

    const handleToggleRole = async (id, role) => {
        const newRole = role === 'admin' ? 'user' : 'admin';
        if (!window.confirm(`Change role to ${newRole}?`)) return;
        try {
            await adminService.updateUser(id, { role: newRole });
            toast.success(`Role changed to ${newRole}`);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed');
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete user "${name}" and all their appointments?`)) return;
        try {
            await adminService.deleteUser(id);
            toast.success('User deleted');
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Delete failed');
        }
    };

    return (
        <div className="page-container">
            <h1 className="page-title"><FiUsers /> Manage Users</h1>

            {/* Search */}
            <div className="search-bar glass-card">
                <FiSearch />
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                />
            </div>

            <p className="result-count">{meta.total} users found</p>

            {loading ? (
                <div className="spinner" style={{ margin: '3rem auto' }} />
            ) : (
                <>
                    <div className="bookings-table-wrap">
                        <table className="bookings-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Verified</th>
                                    <th>Active</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u._id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div className="avatar-sm">{u.name.charAt(0).toUpperCase()}</div>
                                                {u.name}
                                            </div>
                                        </td>
                                        <td>{u.email}</td>
                                        <td>
                                            <span className={`role-badge ${u.role}`} onClick={() => handleToggleRole(u._id, u.role)}
                                                style={{ cursor: 'pointer' }} title="Click to toggle role">
                                                <FiShield size={12} /> {u.role}
                                            </span>
                                        </td>
                                        <td>
                                            {u.isVerified ? <FiCheck style={{ color: 'var(--success)' }} /> : <FiX style={{ color: 'var(--danger)' }} />}
                                        </td>
                                        <td>
                                            <button
                                                className={`toggle-btn ${u.isActive ? 'on' : 'off'}`}
                                                onClick={() => handleToggleActive(u._id, u.isActive)}
                                            >
                                                {u.isActive ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td>
                                            <button className="btn-icon danger" onClick={() => handleDelete(u._id, u.name)} title="Delete">
                                                <FiTrash2 />
                                            </button>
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

export default AdminUsers;
