import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../css/AuthCard.css';
import React from 'react';

export default function SignInForm() {
    const { login } = useAuth();
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [password, setPassword] = useState('');
    const [msg, setMsg] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMsg('');
        setLoading(true);

        try {
            const res = await login({ emailOrUsername, password });
            // console.log("login() result:", res);  // debug

            if (res.ok) {
                // console.log("login ok, navigating to /profile");  // debug
                navigate('/profile');
            } else {
                // console.log("login not ok, showing error");       // debug
                setMsg(
                    typeof res.error === 'string'
                        ? res.error
                        : JSON.stringify(res.error)
                );
            }
        } catch (err) {
            setMsg('Network error. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-card">
            <h2>Sign In</h2>

            {msg && <div className="message">{msg}</div>}
            <form onSubmit={handleSubmit}>
                {/* backend expects username;*/}
                <input
                    type="text"
                    placeholder="Username"
                    value={emailOrUsername}
                    onChange={(e) => setEmailOrUsername(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? 'Signing in…' : 'Sign In'}
                </button>
            </form>
            <div className="link">
                <p>
                    Don't have an account? <Link to="/signup">Sign up</Link>
                </p>
            </div>
        </div>
    );
}
