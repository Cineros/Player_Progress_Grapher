import './css/01-variables.css';
import './css/08-dark-mode.css';
import './css/02-base.css';
import './css/03-layout.css';
import './css/04-nav.css';
import './css/05-components.css';
import './css/06-blog.css';
import './css/07-news.css';
import React from 'react';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    Navigate,
    Outlet,
} from 'react-router-dom';
import { useAuth } from './auth/AuthContext';

import Home from './pages/Home';
import GuildsPage from './pages/Guilds';
import UserProfile from './pages/UserProfile';
import Graphs from './pages/Graphs';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import GraphLogo from './GraphLogo.png';
import Title from './Title.png';
import ToggleSwitch from './components/ToggleSwitch';
import CreateGuild from './pages/CreateGuild';
import GuildDetail from './pages/GuildDetail';

function Header() {
    return (
        <header
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}
        >
            <Link to="/pages/home">
                <img
                    src={GraphLogo}
                    height="100"
                    width="120"
                    alt="logo"
                />
            </Link>
            <Link to="/pages/home">
                <img
                    src={Title}
                    alt="title"
                />
            </Link>
        </header>
    );
}

function AuthLayout() {
    return <Outlet />;
}

function App() {
    const { isAuthenticated, logout } = useAuth();

    return (
        <Router>
            <Header />
            <nav className="app-nav">
                <ul className="nav-list">
                    <li>
                        <Link
                            to="/pages/home"
                            className="nav-button"
                        >
                            Home
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/pages/guild_profile"
                            className="nav-button"
                        >
                            Guilds
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/pages/graph_page"
                            className="nav-button"
                        >
                            Graphs
                        </Link>
                    </li>

                    <div className="nav-right">
                        <li>
                            <ToggleSwitch />
                        </li>

                        {!isAuthenticated && (
                            <li>
                                <Link
                                    to="/signin"
                                    className="nav-button"
                                >
                                    Sign In
                                </Link>
                            </li>
                        )}

                        {isAuthenticated && (
                            <>
                                <li>
                                    <Link
                                        to="/profile"
                                        className="nav-button"
                                    >
                                        Profile
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/signin"
                                        className="nav-button"
                                        onClick={() => logout()}
                                    >
                                        Logout
                                    </Link>
                                </li>
                            </>
                        )}
                    </div>
                </ul>
            </nav>

            <Routes>
                <Route
                    path="/"
                    element={
                        !isAuthenticated ? (
                            <Navigate to="/signin" />
                        ) : (
                            <Navigate to="/pages/home" />
                        )
                    }
                />

                <Route element={<AuthLayout />}>
                    <Route
                        path="/signin"
                        element={<SignIn />}
                    />
                    <Route
                        path="/signup"
                        element={<SignUp />}
                    />
                </Route>

                <Route
                    path="/pages/home"
                    element={<Home />}
                />
                <Route
                    path="/pages/guild_profile"
                    element={<GuildsPage />}
                />
                <Route
                    path="/guilds/:guildId"
                    element={<GuildDetail />}
                />
                <Route
                    path="/pages/graph_page"
                    element={<Graphs />}
                />
                <Route
                    path="/create-guild"
                    element={<CreateGuild />}
                />
                <Route
                    path="/profile"
                    element={<UserProfile />}
                />
                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/"
                            replace
                        />
                    }
                />
            </Routes>
        </Router>
    );
}

export default App;
