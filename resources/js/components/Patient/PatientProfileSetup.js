import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Card, Button, Alert, FormField } from '../Common';

function PatientProfileSetup() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: '',
        date_of_birth: '',
        gender: '',
        address: '',
        blood_group: '',
        medical_history: '',
        allergies: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api.put('/patient/profile', formData);
            navigate('/patient/dashboard');
        } catch (err) {
            const errorMsg = err.response?.data?.errors
                ? Object.values(err.response.data.errors).flat().join(', ')
                : err.response?.data?.message || 'Failed to save profile';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        navigate('/patient/dashboard');
    };

    return (
        <div className="auth-screen">
            <Card variant="elevated" className="auth-screen__card auth-screen__card--lg">
                <div className="auth-screen__header auth-screen__header--left">
                    <h1>Complete Your Profile</h1>
                    <p>Help your doctor provide better care by filling in your medical details</p>
                </div>

                {error && <Alert variant="danger" closeable onClose={() => setError('')}>{error}</Alert>}

                <form onSubmit={handleSubmit} className="auth-screen__form" aria-label="Patient profile setup form">

                    <h3 className="auth-screen__section-title">Personal Information</h3>

                    <FormField
                        label="Full Name"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your full name"
                    />

                    <FormField
                        label="Phone Number"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. 09xxxxxxxxx"
                    />

                    <FormField
                        label="Date of Birth"
                        type="date"
                        name="date_of_birth"
                        value={formData.date_of_birth}
                        onChange={handleChange}
                    />

                    <div className="auth-screen__select-group">
                        <label className="auth-screen__select-label">Gender</label>
                        <select name="gender" value={formData.gender} onChange={handleChange} className="auth-screen__select">
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="auth-screen__select-group">
                        <label className="auth-screen__select-label">Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Your home address"
                            rows={2}
                            className="auth-screen__textarea"
                        />
                    </div>

                    <h3 className="auth-screen__section-title">Medical Information</h3>

                    <div className="auth-screen__select-group">
                        <label className="auth-screen__select-label">Blood Group</label>
                        <select name="blood_group" value={formData.blood_group} onChange={handleChange} className="auth-screen__select">
                            <option value="">Select Blood Group</option>
                            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                                <option key={bg} value={bg}>{bg}</option>
                            ))}
                        </select>
                    </div>

                    <div className="auth-screen__select-group">
                        <label className="auth-screen__select-label">Medical History</label>
                        <textarea
                            name="medical_history"
                            value={formData.medical_history}
                            onChange={handleChange}
                            placeholder="List any past illnesses, surgeries, or chronic conditions"
                            rows={3}
                            className="auth-screen__textarea"
                        />
                    </div>

                    <div className="auth-screen__select-group">
                        <label className="auth-screen__select-label">Allergies</label>
                        <textarea
                            name="allergies"
                            value={formData.allergies}
                            onChange={handleChange}
                            placeholder="List any known allergies (medications, food, etc.)"
                            rows={2}
                            className="auth-screen__textarea"
                        />
                    </div>

                    <h3 className="auth-screen__section-title">Emergency Contact</h3>

                    <FormField
                        label="Emergency Contact Name"
                        type="text"
                        name="emergency_contact_name"
                        value={formData.emergency_contact_name}
                        onChange={handleChange}
                        placeholder="Full name of emergency contact"
                    />

                    <FormField
                        label="Emergency Contact Phone"
                        type="tel"
                        name="emergency_contact_phone"
                        value={formData.emergency_contact_phone}
                        onChange={handleChange}
                        placeholder="Emergency contact phone number"
                    />

                    <div className="auth-screen__actions auth-screen__actions--split">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleSkip}
                            disabled={loading}
                            className="auth-screen__action-btn"
                        >
                            Skip for Now
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={loading}
                            disabled={loading}
                            fullWidth
                            className="auth-screen__action-btn auth-screen__action-btn--primary"
                        >
                            {loading ? 'Saving...' : 'Save & Continue'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}

export default PatientProfileSetup;
