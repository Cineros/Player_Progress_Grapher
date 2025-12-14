import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../css/AuthCard.css';
import React from 'react';

export default function SignUpForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();

    const handleSubmit = async (
        e?:
            | React.FormEvent<HTMLFormElement>
            | React.MouseEvent<HTMLButtonElement>
    ) => {
        if (e && typeof e.preventDefault === 'function') {
            e.preventDefault();
        }

        console.log('[SignUp] handleSubmit fired');
        setMessage('');

        if (password !== confirmPassword) {
            console.log('[SignUp] Password mismatch');
            setMessage('Passwords do not match.');
            return;
        }

        setLoading(true);
        console.log('[SignUp] Sending request to /api/auth/register/…');

        try {
            const res = await fetch('/api/auth/register/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: email.split('@')[0],
                    email,
                    password,
                }),
            });

            const text = await res.text();
            console.log('[SignUp] Response status:', res.status);
            console.log('[SignUp] Response body:', text);

            if (res.ok) {
                setMessage('Account created! You can now sign in.');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setTimeout(() => navigate('/signin'), 1500);
            } else {
                let data: any = {};
                try {
                    data = text ? JSON.parse(text) : {};
                } catch {
                    // non-JSON error, keep as text
                }

                const errorMessage =
                    (data && Object.values(data).flat().join(' ')) ||
                    text ||
                    'Error creating account.';
                setMessage(errorMessage);
            }
        } catch (err) {
            console.error('[SignUp] Network error', err);
            setMessage('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-card">
            <h2>Sign Up</h2>

            {message && <div className="message">{message}</div>}

            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    onClick={handleSubmit}
                >
                    {loading ? 'Creating…' : 'Create Account'}
                </button>
            </form>

            <div className="link">
                Already have an account? <Link to="/signin">Sign In</Link>
            </div>
        </div>
    );
}
