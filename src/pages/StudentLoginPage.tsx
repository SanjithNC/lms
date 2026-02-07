import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useAuth } from '../context/AuthContext';
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export default function StudentLoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const auth = useAuth();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (auth.studentLogin(username, password)) {
            navigate('/student');
        } else {
            setError('Invalid Credentials or Account Not Registered.');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto' }}>
            <Card title="Student Login">
                <p style={{ marginBottom: '16px', color: 'var(--gov-text-muted)' }}>
                    Enter your credentials to access the portal.
                </p>
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Username</label>
                        <input
                            placeholder="Username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Password</label>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                        />
                    </div>
                    <Button type="submit" style={{ width: '100%' }}>Login</Button>

                    {error && <p style={{ color: 'var(--gov-danger)', textAlign: 'center', fontSize: '0.9rem' }}>{error}</p>}

                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--gov-text-muted)' }}>First time here? </span>
                        <a style={{ cursor: 'pointer', textDecoration: 'underline', color: 'var(--gov-accent)' }} onClick={() => navigate('/student-registration')}>
                            Register Now
                        </a>
                    </div>
                </form>
            </Card>
        </div>
    );
}
