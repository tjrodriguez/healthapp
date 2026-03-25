import React from 'react';

function AdminActivityLogsTab({ activityLogs, formatDateTime }) {
    return (
        <section className="admin-activity-logs-tab admin-dashboard__content-card">
            <div className="admin-dashboard__panel-title">ACTIVITY LOGS</div>
            {activityLogs.length === 0 ? (
                <p className="admin-dashboard__calendar-empty">No recent activity.</p>
            ) : (
                <ul className="admin-dashboard__activity-list">
                    {activityLogs.slice(0, 10).map((entry) => (
                        <li key={entry.id} className="admin-dashboard__activity-item">
                            <span className={`admin-dashboard__activity-dot admin-dashboard__activity-dot--${entry.type}`} />
                            <div className="admin-dashboard__activity-content">
                                <p>{entry.message}</p>
                                <small>{formatDateTime(entry.createdAt)}</small>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default AdminActivityLogsTab;
