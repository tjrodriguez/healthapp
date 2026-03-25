import React from 'react';

function AdminDoctorsTab({ doctorSearch, setDoctorSearch, filteredDoctors, formatDate }) {
    return (
        <div className="admin-doctors-tab admin-dashboard__content-card">
            <div className="admin-dashboard__content-header">
                <h3>Doctors</h3>
                <input
                    type="text"
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    className="admin-dashboard__filter-input"
                    placeholder="Search doctor by name or email"
                />
            </div>
            <div className="admin-dashboard__table-container">
                <table className="admin-dashboard__table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Joined</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDoctors.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="admin-dashboard__empty-row">No doctors found</td>
                            </tr>
                        ) : (
                            filteredDoctors.map((doctorItem) => (
                                <tr key={doctorItem.id}>
                                    <td>{doctorItem.name}</td>
                                    <td>{doctorItem.email}</td>
                                    <td>{doctorItem.phone || 'N/A'}</td>
                                    <td>{formatDate(doctorItem.created_at)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminDoctorsTab;
