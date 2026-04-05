import React, { useMemo } from 'react';

function AdminArchiveTab({
    archiveStatusFilter,
    setArchiveStatusFilter,
    loadArchivedAppointments,
    archiveSort,
    setArchiveSort,
    getSortedAppointments,
    archivedAppointments,
    formatDate,
    getStatusClass,
    handleUnarchiveAppointment,
}) {
    const visibleArchived = getSortedAppointments(archivedAppointments, archiveSort);

    // Group appointments by formatted date (Month Day, Year)
    const groupedAppointments = useMemo(() => {
        const groups = {};
        visibleArchived.forEach(appointment => {
            let dateKey;
            const dateObj = new Date(appointment.appointment_date);
            if (!isNaN(dateObj.getTime())) {
                dateKey = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
            } else {
                dateKey = formatDate(appointment.appointment_date);
            }

            if (!groups[dateKey]) {
                groups[dateKey] = [];
            }
            groups[dateKey].push(appointment);
        });
        
        return groups;
    }, [visibleArchived, formatDate]);

    return (
        <div className="admin-archive-tab" style={{ background: 'transparent', boxShadow: 'none', padding: '0' }}>       
            <div className="admin-dashboard__content-header" style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '2rem', border: '1px solid rgba(0,0,0,0.03)' }}>
                <h3 style={{ margin: '0 0 1rem 0', color: '#1F2D3D', fontWeight: 'bold' }}>Archived Appointments</h3>
                <div className="admin-dashboard__filters-row" style={{ margin: '0', display: 'flex', gap: '1rem' }}>
                    <select
                        value={archiveStatusFilter}
                        onChange={(e) => {
                            const value = e.target.value;
                            setArchiveStatusFilter(value);
                            loadArchivedAppointments(value);
                        }}
                        className="admin-dashboard__filter-select"
                        style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid #e0e0e0', outline: 'none' }}
                    >
                        <option value="all">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="rescheduled">Rescheduled</option>
                    </select>
                    <select
                        value={archiveSort}
                        onChange={(e) => setArchiveSort(e.target.value)}
                        className="admin-dashboard__filter-select"
                        style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid #e0e0e0', outline: 'none' }}
                    >
                        <option value="date_desc">Date newest</option>
                        <option value="date_asc">Date oldest</option>
                        <option value="status_asc">Status A-Z</option>
                        <option value="status_desc">Status Z-A</option>
                    </select>
                </div>
            </div>

            <div className="admin-archive__list">
                {Object.keys(groupedAppointments).length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', background: '#fff', borderRadius: '16px', color: '#888', border: '1px solid rgba(0,0,0,0.03)' }}>
                        <svg style={{ width: '48px', height: '48px', margin: '0 auto 1rem', color: '#ccc' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
                        <p>No archived appointments found.</p>
                    </div>
                ) : (
                    Object.entries(groupedAppointments).map(([dateKey, appointments]) => (
                        <div key={dateKey} className="admin-archive__date-group" style={{ marginBottom: '2.5rem' }}>
                            <h4 style={{ 
                                margin: '0 0 1.25rem 0', 
                                color: '#1F2D3D', 
                                fontSize: '1.25rem', 
                                fontWeight: '700', 
                                paddingLeft: '1rem', 
                                borderLeft: '4px solid #6C63FF',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                <svg width="20" height="20" fill="none" stroke="#6C63FF" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                {dateKey}
                                <span style={{ background: 'rgba(108, 99, 255, 0.1)', color: '#6C63FF', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', marginLeft: '0.5rem' }}>
                                    {appointments.length}
                                </span>
                            </h4>
                            
                            <div className="admin-archive__table-wrapper" style={{ overflowX: 'auto', background: '#fff', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.04)' }}>
                                <table className="admin-dashboard__table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                                    <thead style={{ background: '#f8f9fa', borderBottom: '2px solid #e9ecef' }}>
                                        <tr>
                                            <th style={{ padding: '1rem', textAlign: 'left', color: '#6B7A90', fontWeight: '600' }}>Patient</th>
                                            <th style={{ padding: '1rem', textAlign: 'left', color: '#6B7A90', fontWeight: '600' }}>Doctor</th>
                                            <th style={{ padding: '1rem', textAlign: 'left', color: '#6B7A90', fontWeight: '600' }}>Time</th>
                                            <th style={{ padding: '1rem', textAlign: 'left', color: '#6B7A90', fontWeight: '600' }}>Status</th>
                                            <th style={{ padding: '1rem', textAlign: 'right', color: '#6B7A90', fontWeight: '600' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map(appointment => (
                                            <tr key={appointment.id} style={{ borderBottom: '1px solid #e9ecef' }}>
                                                <td style={{ padding: '1rem', color: '#1F2D3D', fontWeight: '500' }}>
                                                    {appointment.patient?.user?.name || 'Unknown'} <br/>
                                                    <span style={{ fontSize: '0.8rem', color: '#6B7A90', fontWeight: 'normal' }}>ID: #{appointment.patient_id}</span>
                                                </td>
                                                <td style={{ padding: '1rem', color: '#1F2D3D' }}>
                                                    Dr. {appointment.doctor?.user?.name || 'Unassigned'}
                                                </td>
                                                <td style={{ padding: '1rem', color: '#1F2D3D' }}>
                                                    {appointment.appointment_time || 'Time Not Set'}
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span className={getStatusClass(appointment.status)} style={{ padding: '0.25rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', border: 'none' }}>
                                                        {appointment.status || 'pending'}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                    <button
                                                        type="button"
                                                        style={{
                                                            padding: '0.5rem 1rem',
                                                            borderRadius: '8px',
                                                            border: '1px solid #6C63FF',
                                                            color: '#6C63FF',
                                                            background: 'transparent',
                                                            cursor: 'pointer',
                                                            fontWeight: 'bold',
                                                            transition: 'all 0.2s ease',
                                                            fontSize: '0.8rem'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.currentTarget.style.background = '#6C63FF';
                                                            e.currentTarget.style.color = '#fff';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.currentTarget.style.background = 'transparent';
                                                            e.currentTarget.style.color = '#6C63FF';
                                                        }}
                                                        onClick={() => handleUnarchiveAppointment(appointment.id)}
                                                    >
                                                        RESTORE
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default AdminArchiveTab;
