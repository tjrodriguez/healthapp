import React from 'react';

function AdminUsersTab({
    setShowUserModal,
    userSearch,
    setUserSearch,
    userRoleFilter,
    setUserRoleFilter,
    userSort,
    setUserSort,
    sortedUsers,
    handleOpenEdit,
    handleDeleteUser,
}) {
    return (
        <div className="admin-users-tab admin-dashboard__content-card">
            <div className="admin-dashboard__content-header">
                <h3>Users Management</h3>
                <button onClick={() => setShowUserModal(true)} className="admin-dashboard__btn-add">
                    + Add User
                </button>
            </div>
            <div className="admin-dashboard__filters-row">
                <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="admin-dashboard__filter-input"
                    placeholder="Search by name or email"
                />
                <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="admin-dashboard__filter-select"
                >
                    <option value="all">All (Patients + Doctors)</option>
                    <option value="patient">Patients only</option>
                    <option value="doctor">Doctors only</option>
                </select>
                <select
                    value={userSort}
                    onChange={(e) => setUserSort(e.target.value)}
                    className="admin-dashboard__filter-select"
                >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="name_asc">Name A-Z</option>
                    <option value="name_desc">Name Z-A</option>
                </select>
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
                        {sortedUsers.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="admin-dashboard__empty-row">No users found</td>
                            </tr>
                        ) : (
                            sortedUsers.map(user => (
                                <tr key={user.id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td style={{ textTransform: 'capitalize' }}>{user.role}</td>
                                    <td>{user.phone || 'N/A'}</td>
                                    <td>
                                        <button onClick={() => handleOpenEdit(user)} className="admin-dashboard__btn-edit">Edit</button>
                                        <button onClick={() => handleDeleteUser(user.id)} className="admin-dashboard__btn-delete">Delete</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminUsersTab;
