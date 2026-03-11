import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [specializations, setSpecializations] = useState([]);

    const [formData, setFormData] = useState({
        name: '',
        password: '',
        password_confirmation: '',
        role: 'patient',
        phone: '',
        // Doctor-specific
        specialization_id: '',
        license_number: '',
        years_of_experience: '',
        qualifications: '',
        consultation_fee: '',
        // Patient-specific
        blood_group: '',
    });

    useEffect(() => {
        loadSpecializations();
    }, []);

    const loadSpecializations = async () => {
        try {
            const res = await api.get('/specializations');
            setSpecializations(res.data.data || []);
        } catch (e) {
            console.error('Failed to load specializations:', e);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.password_confirmation) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            const result = await register(formData);

            if (!result.success) {
                const errorMsg = result.errors
                    ? Object.values(result.errors).flat().join(', ')
                    : result.message || 'Registration failed';
                setError(errorMsg);
                return;
            }

            const { user } = result;

            // Patients go to profile setup; doctors/admins go to dashboard
            if (user.role === 'patient') {
                navigate('/patient/setup');
            } else if (user.role === 'doctor') {
                navigate('/doctor/dashboard');
            } else {
                navigate('/login');
            }
        } catch (err) {
            const errorMsg = err.response?.data?.errors
                ? Object.values(err.response.data.errors).flat().join(', ')
                : err.response?.data?.message || 'Registration failed';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-page__container" style={{ maxWidth: '500px' }}>
                <div className="login-page__header">
                    <h1>Healthcare Appointment System</h1>
                    <p>Create a new account</p>
                </div>

                {error && <div className="login-page__error">{error}</div>}

                <form onSubmit={handleSubmit} className="login-page__form">
                    <div className="login-page__form-group">
                        <label>Username</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Choose a username" />
                    </div>
                    <div className="login-page__form-group">
                        <label>Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required />
                    </div>
                    <div className="login-page__form-group">
                        <label>Confirm Password</label>
                        <input type="password" name="password_confirmation" value={formData.password_confirmation} onChange={handleChange} required />
                    </div>
                    <div className="login-page__form-group">
                        <label>Role</label>
                        <select name="role" value={formData.role} onChange={handleChange}>
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                        </select>
                    </div>
                    <div className="login-page__form-group">
                        <label>Phone</label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
                    </div>

                    {/* Patient-specific fields */}
                    {formData.role === 'patient' && (
                        <div className="login-page__form-group">
                            <label>Blood Group</label>
                            <select name="blood_group" value={formData.blood_group} onChange={handleChange}>
                                <option value="">Select Blood Group</option>
                                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => (
                                    <option key={bg} value={bg}>{bg}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Doctor-specific fields */}
                    {formData.role === 'doctor' && (
                        <>
                            <div className="login-page__form-group">
                                <label>Specialization *</label>
                                <select name="specialization_id" value={formData.specialization_id} onChange={handleChange} required>
                                    <option value="">Select Specialization</option>
                                    {specializations.map(spec => (
                                        <option key={spec.id} value={spec.id}>{spec.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="login-page__form-group">
                                <label>License Number *</label>
                                <input type="text" name="license_number" value={formData.license_number} onChange={handleChange} required />
                            </div>
                            <div className="login-page__form-group">
                                <label>Years of Experience</label>
                                <input type="number" name="years_of_experience" min="0" value={formData.years_of_experience} onChange={handleChange} />
                            </div>
                            <div className="login-page__form-group">
                                <label>Consultation Fee</label>
                                <input type="number" name="consultation_fee" min="0" step="0.01" value={formData.consultation_fee} onChange={handleChange} />
                            </div>
                        </>
                    )}

                    <button type="submit" disabled={loading} className="login-page__submit">
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <div className="login-page__footer">
                    <p>Already have an account? <Link to="/login">Login here</Link></p>
                </div>
            </div>
        </div>
    );
}

export default Register;
