// src/components/Navbar.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const Navbar: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <nav
            style={{
                display: 'flex',
                gap: 12,
                padding: 12,
                background: '#535353',
                color: '#fff',
            }}
        >
            <Link to="/pages/home">
                <button>Home</button>
            </Link>
            <Link to="/pages/guild_profile">
                <button>Guilds</button>
            </Link>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
                {!isAuthenticated && (
                    <>
                        <Link to="/signin">
                            <button>Sign In</button>
                        </Link>
                        <Link to="/signup">
                            <button>Sign Up</button>
                        </Link>
                    </>
                )}

                {isAuthenticated && (
                    <>
                        <Link to="/profile">
                            <button>Profile</button>
                        </Link>
                        <button onClick={logout}>Logout</button>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
