import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

function AdminDashboard() {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({});
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [users, setUsers] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [showUserModal, setShowUserModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editUser, setEditUser] = useState({ id: null, name: '', email: '', password: '', phone: '' });
    const [newUser, setNewUser] = useState({
        name: '', email: '', password: '', role: 'patient', phone: '',
        // Doctor-specific fields
        specialization_id: '',
        license_number: '',
        years_of_experience: '',
        qualifications: '',
        consultation_fee: ''
    });

    useEffect(() => {
        loadDashboard();
        loadSpecializations();
    }, []);

    const loadDashboard = async () => {
        try {
            const response = await api.get('/admin/dashboard');
            setStats(response.data.data?.stats || {});
            setRecentAppointments(response.data.data?.recent_appointments || []);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data.data?.data || []);
        } catch (error) {
            console.error('Failed to load users:', error);
        }
    };

    const loadSpecializations = async () => {
        try {
            const response = await api.get('/specializations');
            setSpecializations(response.data.data || []);
        } catch (error) {
            console.error('Failed to load specializations:', error);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === 'users') loadUsers();
        if (tab === 'dashboard') loadDashboard();
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/users', newUser);
            alert('User created successfully');
            setShowUserModal(false);
            setNewUser({ 
                name: '', email: '', password: '', role: 'patient', phone: '',
                specialization_id: '', license_number: '', years_of_experience: '',
                qualifications: '', consultation_fee: ''
            });
            loadUsers();
        } catch (error) {
            console.error('Failed to create user:', error);
            const errorMsg = error.response?.data?.errors 
                ? Object.values(error.response.data.errors).flat().join(', ')
                : error.response?.data?.message || 'Unknown error';
            alert('Failed to create user: ' + errorMsg);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/admin/users/${userId}`);
            alert('User deleted successfully');
            loadUsers();
        } catch (error) {
            console.error('Failed to delete user:', error);
            alert(error.response?.data?.message || 'Failed to delete user');
        }
    };

    const handleOpenEdit = (u) => {
        setEditUser({ id: u.id, name: u.name, email: u.email, password: '', phone: u.phone || '' });
        setShowEditModal(true);
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        try {
            const payload = { name: editUser.name, email: editUser.email, phone: editUser.phone };
            if (editUser.password) payload.password = editUser.password;
            await api.put(`/admin/users/${editUser.id}`, payload);
            alert('User updated successfully');
            setShowEditModal(false);
            loadUsers();
        } catch (error) {
            console.error('Failed to update user:', error);
            const errorMsg = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join(', ')
                : error.response?.data?.message || 'Unknown error';
            alert('Failed to update user: ' + errorMsg);
        }
    };

    if (loading) {
        return <div className="admin-dashboard__loading">Loading...</div>;
    }

    return (
        <div className="admin-dashboard">
            {/* Header */}
            <div className="admin-dashboard__header">
                <div className="admin-dashboard__header-content">
                    <h1>Admin Dashboard</h1>
                    <p>Welcome, {user?.name}!</p>
                </div>
                <button onClick={logout} className="admin-dashboard__header-logout">
                    Logout
                </button>
            </div>

            {/* Navigation Tabs */}
            <div className="admin-dashboard__tabs">
                {['dashboard', 'users', 'appointments', 'reports'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => handleTabChange(tab)}
                        className={`admin-dashboard__tab ${activeTab === tab ? 'admin-dashboard__tab--active' : ''}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
                <>
                    {/* Stats Grid */}
                    <div className="admin-dashboard__stats-grid">
                        <div className="admin-dashboard__stat-card admin-dashboard__stat-card--primary">
                            <h4>Total Users</h4>
                            <p>{stats.total_users || 0}</p>
                        </div>
                        <div className="admin-dashboard__stat-card admin-dashboard__stat-card--success">
                            <h4>Total Doctors</h4>
                            <p>{stats.total_doctors || 0}</p>
                        </div>
                        <div className="admin-dashboard__stat-card admin-dashboard__stat-card--warning">
                            <h4>Total Patients</h4>
                            <p>{stats.total_patients || 0}</p>
                        </div>
                        <div className="admin-dashboard__stat-card admin-dashboard__stat-card--info">
                            <h4>Total Appointments</h4>
                            <p>{stats.total_appointments || 0}</p>
                        </div>
                        <div className="admin-dashboard__stat-card admin-dashboard__stat-card--secondary">
                            <h4>Pending</h4>
                            <p>{stats.pending_appointments || 0}</p>
                        </div>
                        <div className="admin-dashboard__stat-card admin-dashboard__stat-card--teal">
                            <h4>Completed</h4>
                            <p>{stats.completed_appointments || 0}</p>
                        </div>
                    </div>

                    {/* Recent Appointments */}
                    <div className="admin-dashboard__content-card">
                        <h3>Recent Appointments</h3>
                        {recentAppointments.length === 0 ? (
                            <p>No recent appointments</p>
                        ) : (
                            <div className="admin-dashboard__table-container">
                                <table className="admin-dashboard__table">
                                    <thead>
                                        <tr>
                                            <th>Patient</th>
                                            <th>Doctor</th>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentAppointments.map(apt => (
                                            <tr key={apt.id}>
                                                <td>{apt.patient?.user?.name}</td>
                                                <td>Dr. {apt.doctor?.user?.name}</td>
                                                <td>{new Date(apt.appointment_date).toLocaleDateString()}</td>
                                                <td>{apt.time}</td>
                                                <td>
                                                    <span className={`admin-dashboard__status-badge--${apt.status}`}>
                                                        {apt.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="admin-dashboard__content-card">
                    <div className="admin-dashboard__content-header">
                        <h3>Users Management</h3>
                        <button onClick={() => setShowUserModal(true)} className="admin-dashboard__btn-add">
                            + Add User
                        </button>
                    </div>
                    <div className="admin-dashboard__table-container">
                        <table className="admin-dashboard__table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Phone</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id}>
                                        <td>{user.name}</td>
                                        <td>{user.email}</td>
                                        <td style={{ textTransform: 'capitalize' }}>{user.role}</td>
                                        <td>{user.phone || 'N/A'}</td>
                                        <td>
                                            <button
                                                onClick={() => handleOpenEdit(user)}
                                                className="admin-dashboard__btn-edit"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user.id)}
                                                className="admin-dashboard__btn-delete"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Other tabs placeholder */}
            {activeTab === 'appointments' && (
                <div className="admin-dashboard__placeholder">
                    <h3>Appointments Management</h3>
                    <p>View and manage all system appointments here.</p>
                </div>
            )}

            {activeTab === 'reports' && (
                <div className="admin-dashboard__placeholder">
                    <h3>Reports & Analytics</h3>
                    <p>System reports and analytics will appear here.</p>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="modal__overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal__content" onClick={(e) => e.stopPropagation()}>
                        <h3>Edit User</h3>
                        <form onSubmit={handleEditUser}>
                            <div className="modal__form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    value={editUser.name}
                                    onChange={(e) => setEditUser({...editUser, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={editUser.email}
                                    onChange={(e) => setEditUser({...editUser, email: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>New Password <small>(leave blank to keep current)</small></label>
                                <input
                                    type="password"
                                    value={editUser.password}
                                    onChange={(e) => setEditUser({...editUser, password: e.target.value})}
                                    placeholder="Enter new password"
                                    minLength={8}
                                />
                                {editUser.password && editUser.password.length < 8 && (
                                    <small style={{ color: 'red' }}>Password must be at least 8 characters</small>
                                )}
                            </div>
                            <div className="modal__form-group">
                                <label>Phone</label>
                                <input
                                    type="tel"
                                    value={editUser.phone}
                                    onChange={(e) => setEditUser({...editUser, phone: e.target.value})}
                                />
                            </div>
                            <div className="modal__actions">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="modal__btn-cancel"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="modal__btn-submit">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create User Modal */}
            {showUserModal && (
                <div className="modal__overlay" onClick={() => setShowUserModal(false)}>
                    <div className="modal__content" onClick={(e) => e.stopPropagation()}>
                        <h3>Create New User</h3>
                        <form onSubmit={handleCreateUser}>
                            <div className="modal__form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    value={newUser.name}
                                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={newUser.email}
                                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Password</label>
                                <input
                                    type="password"
                                    value={newUser.password}
                                    onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Role</label>
                                <select
                                    value={newUser.role}
                                    onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                                >
                                    <option value="patient">Patient</option>
                                    <option value="doctor">Doctor</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="modal__form-group">
                                <label>Phone</label>
                                <input
                                    type="tel"
                                    value={newUser.phone}
                                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                                />
                            </div>

                            {/* Doctor-specific fields */}
                            {newUser.role === 'doctor' && (
                                <>
                                    <div className="modal__form-group">
                                        <label>Specialization *</label>
                                        <select
                                            value={newUser.specialization_id}
                                            onChange={(e) => setNewUser({...newUser, specialization_id: e.target.value})}
                                            required
                                        >
                                            <option value="">Select Specialization</option>
                                            {specializations.map(spec => (
                                                <option key={spec.id} value={spec.id}>{spec.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="modal__form-group">
                                        <label>License Number *</label>
                                        <input
                                            type="text"
                                            value={newUser.license_number}
                                            onChange={(e) => setNewUser({...newUser, license_number: e.target.value})}
                                            required
                                        />
                                    </div>
                                    <div className="modal__form-group">
                                        <label>Years of Experience</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={newUser.years_of_experience}
                                            onChange={(e) => setNewUser({...newUser, years_of_experience: e.target.value})}
                                        />
                                    </div>
                                    <div className="modal__form-group">
                                        <label>Qualifications</label>
                                        <textarea
                                            value={newUser.qualifications}
                                            onChange={(e) => setNewUser({...newUser, qualifications: e.target.value})}
                                            rows="3"
                                        />
                                    </div>
                                    <div className="modal__form-group">
                                        <label>Consultation Fee</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={newUser.consultation_fee}
                                            onChange={(e) => setNewUser({...newUser, consultation_fee: e.target.value})}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="modal__actions">
                                <button
                                    type="button"
                                    onClick={() => setShowUserModal(false)}
                                    className="modal__btn-cancel"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="modal__btn-submit">
                                    Create User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;
