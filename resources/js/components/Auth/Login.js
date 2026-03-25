import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, Alert, FormField } from '../Common';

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
        <div className="auth-screen">
            <Card variant="elevated" className="auth-screen__card auth-screen__card--sm">
                <div className="auth-screen__header">
                    <h1>HealthCare</h1>
                    <p>Login to your account</p>
                </div>

                {error && (
                    <Alert variant="danger" closeable onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="auth-screen__form" aria-label="Login form">
                    <FormField
                        label="Username or Email"
                        type="text"
                        name="login"
                        value={loginValue}
                        onChange={(e) => setLoginValue(e.target.value)}
                        placeholder="Enter your username or email"
                        required
                    />

                    <FormField
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        loading={loading}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </Button>
                </form>

                <div className="auth-screen__footer">
                    <p>
                        Don't have an account?{' '}
                        <Link to="/register" className="auth-screen__link">
                            Register here
                        </Link>
                    </p>
                    <details className="auth-screen__details">
                        <summary>Demo Credentials</summary>
                        <div className="auth-screen__credentials">
                            <p>👤 Admin: admin@healthapp.com</p>
                            <p>🔒 Password: password</p>
                        </div>
                    </details>
                </div>
            </Card>
        </div>
    );
}

export default Login;
