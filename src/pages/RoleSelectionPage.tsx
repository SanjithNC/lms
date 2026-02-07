import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function RoleSelectionPage() {
    const navigate = useNavigate();

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto' }}>
            <Card title="Select Role">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <Button onClick={() => navigate('/student-login')}>Student</Button>
                    <Button onClick={() => navigate('/admin-login')}>Admin</Button>
                </div>
            </Card>
        </div>
    );
}
