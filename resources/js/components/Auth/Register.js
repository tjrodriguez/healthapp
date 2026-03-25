import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Card, Button, Alert, FormField } from '../Common';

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
        <div className="auth-screen">
            <Card variant="elevated" className="auth-screen__card auth-screen__card--md">
                <div className="auth-screen__header">
                    <h1>HealthCare</h1>
                    <p>Create a new account</p>
                </div>

                {error && (
                    <Alert variant="danger" closeable onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="auth-screen__form" aria-label="Registration form">
                    <FormField
                        label="Username"
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Choose a username"
                        required
                    />

                    <FormField
                        label="Password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <FormField
                        label="Confirm Password"
                        type="password"
                        name="password_confirmation"
                        value={formData.password_confirmation}
                        onChange={handleChange}
                        required
                    />

                    <div className="auth-screen__select-group">
                        <label className="auth-screen__select-label">Role</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="auth-screen__select"
                        >
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                        </select>
                    </div>

                    <FormField
                        label="Phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                    />

                    {/* Patient-specific fields */}
                    {formData.role === 'patient' && (
                        <div className="auth-screen__select-group">
                            <label className="auth-screen__select-label">Blood Group</label>
                            <select
                                name="blood_group"
                                value={formData.blood_group}
                                onChange={handleChange}
                                className="auth-screen__select"
                            >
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
                            <div className="auth-screen__select-group">
                                <label className="auth-screen__select-label">Specialization *</label>
                                <select
                                    name="specialization_id"
                                    value={formData.specialization_id}
                                    onChange={handleChange}
                                    required
                                    className="auth-screen__select"
                                >
                                    <option value="">Select Specialization</option>
                                    {specializations.map(spec => (
                                        <option key={spec.id} value={spec.id}>{spec.name}</option>
                                    ))}
                                </select>
                            </div>
                            <FormField
                                label="License Number *"
                                type="text"
                                name="license_number"
                                value={formData.license_number}
                                onChange={handleChange}
                                required
                            />
                            <FormField
                                label="Years of Experience"
                                type="number"
                                name="years_of_experience"
                                value={formData.years_of_experience}
                                onChange={handleChange}
                            />
                            <FormField
                                label="Consultation Fee"
                                type="number"
                                name="consultation_fee"
                                value={formData.consultation_fee}
                                onChange={handleChange}
                            />
                        </>
                    )}

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        loading={loading}
                        disabled={loading}
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </Button>
                </form>

                <div className="auth-screen__footer">
                    <p>
                        Already have an account?{' '}
                        <Link to="/login" className="auth-screen__link">
                            Login here
                        </Link>
                    </p>
                </div>
            </Card>
        </div>
    );
}

export default Register;
