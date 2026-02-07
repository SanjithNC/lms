import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';

export function NavBar() {
    const auth = useAuth();
    return (
        <nav style={{
            padding: 'var(--space-md) var(--space-lg)',
            backgroundColor: 'var(--gov-primary)',
            marginBottom: 'var(--space-xl)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
                <Link to="/student" style={{ color: 'white', fontWeight: 600 }}>Student Portal</Link>
                {auth.user && <Link to="/admin" style={{ color: 'var(--gov-accent)', fontWeight: 600 }}>Admin Panel</Link>}
            </div>
            {auth.user ? (
                <Button variant="danger" onClick={auth.logout} style={{ fontSize: '0.8rem', padding: '4px 12px' }}>
                    Logout
                </Button>
            ) : (
                <Link to="/login" style={{ color: 'white', opacity: 0.8 }}>Login</Link>
            )}
        </nav>
    );
}
