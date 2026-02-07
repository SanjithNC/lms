import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibraryState } from '../context/LibraryContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { sendOTPEmail, isEmailServiceConfigured } from '../services/emailService';

export default function StudentRegistrationPage() {
    const navigate = useNavigate();
    const library = useLibraryState();

    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Step 1: Verification
    const [rollNo, setRollNo] = useState('');
    const [email, setEmail] = useState('');
    const [studentId, setStudentId] = useState(''); // Retrieved on verification

    // Step 2: OTP
    const [otp, setOtp] = useState('');
    const [generatedOtp, setGeneratedOtp] = useState('');

    // Step 3: Credentials
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPass, setConfirmPass] = useState('');

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validation: Roll number must be exactly 7 characters
        if (rollNo.length !== 7) {
            setError("Roll Number must be exactly 7 characters.");
            setLoading(false);
            return;
        }

        try {
            const student = library.verifyForRegistration(rollNo, email);
            if (student) {
                setStudentId(student.id);

                // Generate OTP
                const code = Math.floor(100000 + Math.random() * 900000).toString();
                setGeneratedOtp(code);

                // Send OTP via email
                try {
                    await sendOTPEmail(email, student.name || email.split('@')[0], code);

                    // Check if using mock mode
                    if (!isEmailServiceConfigured()) {
                        // In development mode, show informational message
                        alert(`Development Mode: OTP has been generated.\n\nOTP Code: ${code}\n\nNote: Configure EmailJS to send real emails.`);
                    } else {
                        alert(`OTP has been sent to ${email}. Please check your inbox.`);
                    }

                    setStep(2);
                } catch (emailError: any) {
                    setError(`Failed to send OTP: ${emailError.message}`);
                }
            } else {
                setError("Verification Failed. Invalid Roll Number/Email or verification required by Admin.");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOtpVerify = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (otp === generatedOtp) {
            setStep(3);
        } else {
            setError("Invalid OTP.");
        }
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (password !== confirmPass) {
            setError("Passwords do not match.");
            return;
        }
        if (username.length < 3) {
            setError("Username too short.");
            return;
        }

        try {
            library.registerStudent(studentId, username, password);
            alert("Registration Successful! Please Login.");
            navigate('/student-login');
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div style={{ maxWidth: '500px', margin: '60px auto' }}>
            <Card title="Student Registration">
                {step === 1 && (
                    <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <p style={{ color: 'var(--gov-text-muted)', fontSize: '0.9rem' }}>
                            Step 1/3: Verify Identity
                        </p>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Roll Number</label>
                            <input
                                placeholder="e.g. 2024001 (7 chars)"
                                value={rollNo} onChange={e => setRollNo(e.target.value)}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Email Address</label>
                            <input
                                type="email" placeholder="e.g. alice@example.com"
                                value={email} onChange={e => setEmail(e.target.value)}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                                required
                            />
                        </div>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Sending OTP...' : 'Send OTP'}
                        </Button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleOtpVerify} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <p style={{ color: 'var(--gov-text-muted)', fontSize: '0.9rem' }}>
                            Step 2/3: Enter OTP
                        </p>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>OTP Code</label>
                            <input
                                placeholder="6-digit code"
                                value={otp} onChange={e => setOtp(e.target.value)}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                                required
                            />
                        </div>
                        <Button type="submit">Verify OTP</Button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <p style={{ color: 'var(--gov-text-muted)', fontSize: '0.9rem' }}>
                            Step 3/3: Create Credentials
                        </p>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Username</label>
                            <input
                                placeholder="Chosen Username"
                                value={username} onChange={e => setUsername(e.target.value)}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Password</label>
                            <input
                                type="password" placeholder="Min 6 chars"
                                value={password} onChange={e => setPassword(e.target.value)}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Confirm Password</label>
                            <input
                                type="password" placeholder="Re-enter password"
                                value={confirmPass} onChange={e => setConfirmPass(e.target.value)}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
                                required
                            />
                        </div>
                        <Button type="submit">Complete Registration</Button>
                    </form>
                )}

                {error && <div style={{ marginTop: '16px', padding: '8px', background: 'var(--gov-danger)', color: 'white', borderRadius: '4px', textAlign: 'center' }}>{error}</div>}

                {step === 1 && (
                    <div style={{ marginTop: '16px', textAlign: 'center' }}>
                        <a style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => navigate('/student-login')}>
                            Already registered? Login here.
                        </a>
                    </div>
                )}
            </Card>
        </div>
    );
}
