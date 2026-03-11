import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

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
        <div className="login-page">
            <div className="login-page__container" style={{ maxWidth: '560px' }}>
                <div className="login-page__header">
                    <h1>Complete Your Profile</h1>
                    <p>Help your doctor provide better care by filling in your medical details</p>
                </div>

                {error && <div className="login-page__error">{error}</div>}

                <form onSubmit={handleSubmit} className="login-page__form">

                    <p style={{ fontWeight: 'bold', marginBottom: '8px', color: '#555' }}>Personal Information</p>

                    <div className="login-page__form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Your full name"
                        />
                    </div>

                    <div className="login-page__form-group">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="e.g. 09xxxxxxxxx"
                        />
                    </div>

                    <div className="login-page__form-group">
                        <label>Date of Birth</label>
                        <input
                            type="date"
                            name="date_of_birth"
                            value={formData.date_of_birth}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="login-page__form-group">
                        <label>Gender</label>
                        <select name="gender" value={formData.gender} onChange={handleChange}>
                            <option value="">Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="login-page__form-group">
                        <label>Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Your home address"
                            rows={2}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', resize: 'vertical' }}
                        />
                    </div>

                    <p style={{ fontWeight: 'bold', margin: '16px 0 8px', color: '#555' }}>Medical Information</p>

                    <div className="login-page__form-group">
                        <label>Blood Group</label>
                        <select name="blood_group" value={formData.blood_group} onChange={handleChange}>
                            <option value="">Select Blood Group</option>
                            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                                <option key={bg} value={bg}>{bg}</option>
                            ))}
                        </select>
                    </div>

                    <div className="login-page__form-group">
                        <label>Medical History</label>
                        <textarea
                            name="medical_history"
                            value={formData.medical_history}
                            onChange={handleChange}
                            placeholder="List any past illnesses, surgeries, or chronic conditions"
                            rows={3}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', resize: 'vertical' }}
                        />
                    </div>

                    <div className="login-page__form-group">
                        <label>Allergies</label>
                        <textarea
                            name="allergies"
                            value={formData.allergies}
                            onChange={handleChange}
                            placeholder="List any known allergies (medications, food, etc.)"
                            rows={2}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', resize: 'vertical' }}
                        />
                    </div>

                    <p style={{ fontWeight: 'bold', margin: '16px 0 8px', color: '#555' }}>Emergency Contact</p>

                    <div className="login-page__form-group">
                        <label>Emergency Contact Name</label>
                        <input
                            type="text"
                            name="emergency_contact_name"
                            value={formData.emergency_contact_name}
                            onChange={handleChange}
                            placeholder="Full name of emergency contact"
                        />
                    </div>

                    <div className="login-page__form-group">
                        <label>Emergency Contact Phone</label>
                        <input
                            type="tel"
                            name="emergency_contact_phone"
                            value={formData.emergency_contact_phone}
                            onChange={handleChange}
                            placeholder="Emergency contact phone number"
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button
                            type="button"
                            onClick={handleSkip}
                            disabled={loading}
                            style={{ flex: 1, padding: '12px', background: '#e0e0e0', color: '#333', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500' }}
                        >
                            Skip for Now
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="login-page__submit"
                            style={{ flex: 2 }}
                        >
                            {loading ? 'Saving...' : 'Save & Continue'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default PatientProfileSetup;
