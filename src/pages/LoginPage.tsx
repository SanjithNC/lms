import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const auth = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const from = location.state?.from?.pathname || "/admin";

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (auth.login(username, password)) {
            navigate(from, { replace: true });
        } else {
            setError("Invalid Credentials (Try: admin / password)");
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto' }}>
            <Card title="Secure Access">
                <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem', fontWeight: 600 }}>Username</label>
                        <input
                            placeholder="e.g. admin"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem', fontWeight: 600 }}>Password</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            style={{ width: '100%', padding: '8px', border: '1px solid var(--border-light)', borderRadius: '4px' }}
                        />
                    </div>

                    <Button type="submit" style={{ width: '100%' }}>Sign In</Button>

                    {error && <div style={{
                        padding: '8px',
                        backgroundColor: 'var(--gov-danger)',
                        color: 'white',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        textAlign: 'center'
                    }}>{error}</div>}
                </form>
            </Card>
        </div>
    );
}
