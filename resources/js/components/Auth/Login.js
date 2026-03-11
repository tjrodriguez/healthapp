import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Login() {
    const [loginValue, setLoginValue] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(loginValue, password);

        if (result.success) {
            // Redirect based on role
            const { role } = result.user;
            if (role === 'admin') {
                navigate('/admin/dashboard');
            } else if (role === 'doctor') {
                navigate('/doctor/dashboard');
            } else {
                navigate('/patient/dashboard');
            }
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    return (
        <div className="login-page">
            <div className="login-page__container">
                <div className="login-page__header">
                    <h1>Healthcare Appointment System</h1>
                    <p>Login to your account</p>
                </div>

                {error && (
                    <div className="login-page__error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-page__form">
                    <div className="login-page__form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={loginValue}
                            onChange={(e) => setLoginValue(e.target.value)}
                            placeholder="Enter your username"
                            required
                        />
                    </div>

                    <div className="login-page__form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="login-page__submit"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="login-page__footer">
                    <p>
                        Don't have an account?{' '}
                        <Link to="/register">Register here</Link>
                    </p>
                    <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
                        <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold' }}>Demo Credentials:</p>
                        <p style={{ margin: '5px 0 0', fontSize: '11px' }}>
                            Admin: admin@healthapp.com / password
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
