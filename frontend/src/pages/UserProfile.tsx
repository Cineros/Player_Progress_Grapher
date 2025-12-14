import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import PageContainer from '../components/PageContainer';
import RectContainer from '../components/RectContainer';
import { apiFetch } from '../api/api';

type GuildOwner = {
    id: number;
    username: string;
};

type Guild = {
    id: number;
    name: string;
    realm?: string;
    faction?: string;
    owner?: GuildOwner;
};

export default function Profile() {
    const { isAuthenticated, user, loading } = useAuth();

    // Guilds this user owns (GM)
    const [ownedGuilds, setOwnedGuilds] = useState<Guild[]>([]);
    const [guildsLoading, setGuildsLoading] = useState(false);

    // Normalize user shape (Profile-with-user vs plain User)
    const profileAny: any = user || null;
    const coreUser = profileAny?.user ?? profileAny;
    const userId: number | null = coreUser?.id ?? null;

    useEffect(() => {
        if (!userId) return;

        const loadGuilds = async () => {
            setGuildsLoading(true);
            try {
                const data = await apiFetch<Guild[]>('/api/guilds/');
                // Treat "owner" as guild master; filter to guilds where this user is GM
                const owned = data.filter(
                    (g) => g.owner && g.owner.id === userId
                );
                setOwnedGuilds(owned);
            } catch (err) {
                console.error('Failed to load guilds for profile', err);
                setOwnedGuilds([]);
            } finally {
                setGuildsLoading(false);
            }
        };

        loadGuilds();
    }, [userId]);

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/signin"
                replace
            />
        );
    }

    if (loading) {
        return (
            <PageContainer>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '40vh',
                        color: '#ddd',
                    }}
                >
                    Loading profile…
                </div>
            </PageContainer>
        );
    }

    if (!user) {
        return (
            <PageContainer>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '40vh',
                        color: '#ddd',
                    }}
                >
                    No profile information available.
                </div>
            </PageContainer>
        );
    }

    const username = coreUser.username ?? 'Unknown';
    const email = coreUser.email ?? 'Not set';
    const displayName =
        coreUser.display_name || profileAny.display_name || username;

    const wowRealm = profileAny.wow_realm || 'No realm set';
    const bio = profileAny.bio || "You haven't added a bio yet.";
    const avatarUrl =
        profileAny.avatar_url && typeof profileAny.avatar_url === 'string'
            ? profileAny.avatar_url
            : null;

    return (
        <PageContainer>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    padding: '1rem',
                }}
            >
                {/* Header row */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: '1rem',
                    }}
                >
                    <h2 style={{ fontSize: '1.8rem' }}>My Profile</h2>
                    <span style={{ color: '#9fd', fontSize: '0.9rem' }}>
                        Logged in as <strong>{username}</strong>
                    </span>
                </div>

                {/* Main content */}
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '1rem',
                    }}
                >
                    {/* Left: core profile card */}
                    <RectContainer
                        width="320px"
                        height="auto"
                        style={{
                            flex: '0 0 320px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            gap: '0.75rem',
                        }}
                    >
                        {/* Avatar / initials */}
                        <div
                            style={{
                                width: 96,
                                height: 96,
                                borderRadius: '50%',
                                border: '3px solid #68b2b8ff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                                background:
                                    'radial-gradient(circle at 30% 20%, #68b2b8ff, rgba(0,0,0,0.8))',
                                marginBottom: '0.5rem',
                            }}
                        >
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    alt={displayName}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                    }}
                                />
                            ) : (
                                <span
                                    style={{
                                        fontSize: '2.4rem',
                                        fontWeight: 700,
                                        textShadow: '0 0 6px rgba(0,0,0,0.7)',
                                    }}
                                >
                                    {displayName?.[0]?.toUpperCase() ?? '?'}
                                </span>
                            )}
                        </div>

                        <div>
                            <div
                                style={{ fontSize: '1.3rem', fontWeight: 700 }}
                            >
                                {displayName}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#bbb' }}>
                                @{username}
                            </div>
                        </div>

                        <div
                            style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}
                        >
                            <strong>Email:</strong> {email}
                        </div>

                        <div
                            style={{
                                marginTop: '0.75rem',
                                fontSize: '0.85rem',
                                color: '#9fd',
                            }}
                        >
                            <strong>WoW Realm:</strong> {wowRealm}
                        </div>
                    </RectContainer>

                    {/* Right column: About + My Guilds */}
                    <div
                        style={{
                            flex: '1 1 280px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                        }}
                    >
                        {/* About card */}
                        <RectContainer
                            width="100%"
                            height="auto"
                        >
                            <h3 style={{ marginBottom: '0.5rem' }}>About</h3>
                            <p style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>
                                {bio}
                            </p>
                        </RectContainer>

                        {/* My guilds card */}
                        <RectContainer
                            width="100%"
                            height="auto"
                        >
                            <h3 style={{ marginBottom: '0.5rem' }}>
                                My Guilds
                            </h3>

                            {guildsLoading && (
                                <p
                                    style={{
                                        fontSize: '0.9rem',
                                        color: '#ccc',
                                    }}
                                >
                                    Loading your guilds…
                                </p>
                            )}

                            {!guildsLoading && ownedGuilds.length === 0 && (
                                <p
                                    style={{
                                        fontSize: '0.9rem',
                                        color: '#ccc',
                                    }}
                                >
                                    You don’t own any guilds yet. Create one
                                    from the Guilds page to see it here.
                                </p>
                            )}

                            {!guildsLoading && ownedGuilds.length > 0 && (
                                <ul
                                    style={{
                                        margin: 0,
                                        paddingLeft: '1.2rem',
                                        fontSize: '0.9rem',
                                    }}
                                >
                                    {ownedGuilds.map((g) => (
                                        <li
                                            key={g.id}
                                            style={{ marginBottom: '0.25rem' }}
                                        >
                                            <strong>{g.name}</strong>{' '}
                                            <span style={{ color: '#bbb' }}>
                                                {g.realm ? `— ${g.realm}` : ''}{' '}
                                                {g.faction
                                                    ? `(${g.faction})`
                                                    : ''}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </RectContainer>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
}
