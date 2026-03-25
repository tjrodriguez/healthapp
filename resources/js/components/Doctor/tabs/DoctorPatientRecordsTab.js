import React, { useMemo, useState } from 'react';
import { Badge, Card, FormField } from '../../Common';

function DoctorPatientRecordsTab({ appointments, formatDate, formatTime12Hour }) {
    const [patientSearch, setPatientSearch] = useState('');
    const [selectedPatient, setSelectedPatient] = useState(null);

    const patients = useMemo(() => {
        const uniquePatients = {};
        appointments.forEach((appointment) => {
            const patient = appointment.patient;
            if (patient && patient.id) {
                uniquePatients[patient.id] = patient;
            }
        });
        return Object.values(uniquePatients);
    }, [appointments]);

    const filteredPatients = useMemo(() => {
        const searchText = patientSearch.trim().toLowerCase();
        if (!searchText) {
            return patients;
        }

        return patients.filter((patient) => (
            (patient.user?.name || '').toLowerCase().includes(searchText)
            || (patient.user?.email || '').toLowerCase().includes(searchText)
        ));
    }, [patients, patientSearch]);

    const patientAppointmentHistory = useMemo(() => {
        if (!selectedPatient) {
            return [];
        }

        return appointments.filter((appointment) => appointment.patient_id === selectedPatient.id);
    }, [appointments, selectedPatient]);

    const selectedPatientStats = useMemo(() => {
        const totalVisits = patientAppointmentHistory.length;
        const completedVisits = patientAppointmentHistory.filter((appointment) => appointment.status === 'completed').length;
        const upcomingVisits = patientAppointmentHistory.filter((appointment) => ['pending', 'confirmed', 'rescheduled'].includes(appointment.status)).length;

        return {
            totalVisits,
            completedVisits,
            upcomingVisits,
        };
    }, [patientAppointmentHistory]);

    return (
        <div className="doctor-patient-records-tab doctor-dashboard__patients-container">
            <div className="doctor-dashboard__patients-layout">
                <aside className="doctor-dashboard__patients-sidebar">
                    <FormField
                        label="Search Patients"
                        type="text"
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                        placeholder="Search by patient name or email"
                    />
                    <div className="doctor-dashboard__patients-toolbar">
                        <span className="doctor-dashboard__patients-label">Patient Directory</span>
                        <span className="doctor-dashboard__patients-count">{filteredPatients.length}</span>
                    </div>
                    <div className="doctor-dashboard__patients-list">
                        {filteredPatients.length === 0 ? (
                            <p className="doctor-dashboard__empty-note">No patients found.</p>
                        ) : (
                            filteredPatients.map((patient) => (
                                <button
                                    key={patient.id}
                                    type="button"
                                    className={`doctor-dashboard__patient-item ${selectedPatient?.id === patient.id ? 'doctor-dashboard__patient-item--active' : ''}`}
                                    onClick={() => setSelectedPatient(patient)}
                                >
                                    <div className="doctor-dashboard__patient-name">{patient.user?.name || 'Unknown'}</div>
                                    <div className="doctor-dashboard__patient-email">{patient.user?.email || '-'}</div>
                                </button>
                            ))
                        )}
                    </div>
                </aside>

                <section className="doctor-dashboard__patient-details">
                    {selectedPatient ? (
                        <Card variant="elevated">
                            <div className="doctor-dashboard__patient-header">
                                <h3>{selectedPatient.user?.name || 'Unknown Patient'}</h3>
                                <Badge variant="info">{selectedPatient.status || 'active'}</Badge>
                            </div>

                            <div className="doctor-dashboard__patient-summary-grid">
                                <div className="doctor-dashboard__patient-summary-card">
                                    <div className="doctor-dashboard__patient-summary-label">Total Visits</div>
                                    <div className="doctor-dashboard__patient-summary-value">{selectedPatientStats.totalVisits}</div>
                                </div>
                                <div className="doctor-dashboard__patient-summary-card">
                                    <div className="doctor-dashboard__patient-summary-label">Completed</div>
                                    <div className="doctor-dashboard__patient-summary-value">{selectedPatientStats.completedVisits}</div>
                                </div>
                                <div className="doctor-dashboard__patient-summary-card">
                                    <div className="doctor-dashboard__patient-summary-label">Upcoming</div>
                                    <div className="doctor-dashboard__patient-summary-value">{selectedPatientStats.upcomingVisits}</div>
                                </div>
                            </div>

                            <div className="doctor-dashboard__patient-info">
                                <h4>Contact Information</h4>
                                <div className="doctor-dashboard__patient-data-grid">
                                    <div className="doctor-dashboard__patient-data-item">
                                        <span className="doctor-dashboard__patient-data-label">Email</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.user?.email || '-'}</span>
                                    </div>
                                    <div className="doctor-dashboard__patient-data-item">
                                        <span className="doctor-dashboard__patient-data-label">Phone</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.phone || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="doctor-dashboard__patient-info">
                                <h4>Medical Information</h4>
                                <div className="doctor-dashboard__patient-data-grid">
                                    <div className="doctor-dashboard__patient-data-item">
                                        <span className="doctor-dashboard__patient-data-label">Blood Group</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.blood_group || '-'}</span>
                                    </div>
                                    <div className="doctor-dashboard__patient-data-item doctor-dashboard__patient-data-item--full">
                                        <span className="doctor-dashboard__patient-data-label">Medical History</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.medical_history || '-'}</span>
                                    </div>
                                    <div className="doctor-dashboard__patient-data-item doctor-dashboard__patient-data-item--full">
                                        <span className="doctor-dashboard__patient-data-label">Allergies</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.allergies || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="doctor-dashboard__patient-info">
                                <h4>Emergency Contact</h4>
                                <div className="doctor-dashboard__patient-data-grid">
                                    <div className="doctor-dashboard__patient-data-item">
                                        <span className="doctor-dashboard__patient-data-label">Name</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.emergency_contact_name || '-'}</span>
                                    </div>
                                    <div className="doctor-dashboard__patient-data-item">
                                        <span className="doctor-dashboard__patient-data-label">Phone</span>
                                        <span className="doctor-dashboard__patient-data-value">{selectedPatient.emergency_contact_phone || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="doctor-dashboard__patient-appointments">
                                <h4>Appointment History</h4>
                                {patientAppointmentHistory.length === 0 ? (
                                    <p className="doctor-dashboard__empty-note">No appointments with this patient.</p>
                                ) : (
                                    <div className="doctor-dashboard__table-container">
                                        <table className="doctor-dashboard__table">
                                            <thead>
                                                <tr>
                                                    <th>Date</th>
                                                    <th>Time</th>
                                                    <th>Status</th>
                                                    <th>Reason</th>
                                                    <th>Notes</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {patientAppointmentHistory.map((appointment) => (
                                                    <tr key={appointment.id}>
                                                        <td>{formatDate(appointment.appointment_date)}</td>
                                                        <td>{formatTime12Hour(appointment.appointment_time)}</td>
                                                        <td>
                                                            <Badge variant={appointment.status === 'completed' ? 'success' : appointment.status === 'cancelled' ? 'danger' : appointment.status === 'confirmed' ? 'info' : 'warning'}>
                                                                {appointment.status}
                                                            </Badge>
                                                        </td>
                                                        <td>{appointment.reason || '-'}</td>
                                                        <td>{appointment.notes || appointment.diagnosis || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </Card>
                    ) : (
                        <Card variant="elevated">
                            <p className="doctor-dashboard__empty-note">Select a patient to view their details and appointment history.</p>
                        </Card>
                    )}
                </section>
            </div>
        </div>
    );
}

export default DoctorPatientRecordsTab;
