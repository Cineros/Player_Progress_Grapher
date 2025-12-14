import { useState, useEffect, useCallback } from 'react';
import AutoSearchBar from '../components/AutoSearchBar';
import RectContainer from '../components/RectContainer';
import { Link, useNavigate } from 'react-router-dom';
import React from 'react';

type GuildOwner = {
    id: number;
    username: string;
};

type Guild = {
    id: number;
    name: string;
    realm: string;
    faction: string;
    owner?: GuildOwner;
};

export default function Guilds() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Guild[]>([]);
    const navigate = useNavigate();

    // Fetch guilds from backend
    const fetchGuilds = useCallback(async () => {
        try {
            const res = await fetch('http://localhost:8000/api/guilds/', {
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const data = await res.json();
            console.log('[Guilds] Guild list:', data);

            const guilds = Array.isArray(data)
                ? data
                : Array.isArray((data as any).results)
                ? (data as any).results
                : [];

            setResults(guilds);
        } catch (err) {
            console.error('Failed to fetch guilds:', err);
        }
    }, []);
    useEffect(() => {
        fetchGuilds();
    }, [fetchGuilds]);

    const safeResults = Array.isArray(results) ? results : [];
    const filteredResults = safeResults.filter((guild) =>
        guild.name.toLowerCase().includes(query.toLowerCase())
    );

    const deleteGuild = async (id: number) => {
        if (!window.confirm('Delete this guild? This cannot be undone.'))
            return;

        try {
            const res = await fetch(`http://localhost:8000/api/guilds/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    ...(localStorage.getItem('accessToken')
                        ? {
                              Authorization: `Bearer ${localStorage.getItem(
                                  'accessToken'
                              )}`,
                          }
                        : {}),
                },
            });

            if (res.status === 204) fetchGuilds();
            else {
                const body = await res.json().catch(() => ({}));
                alert(body.detail || 'Failed to delete guild (permissions?).');
            }
        } catch (err) {
            console.error('Delete failed', err);
            alert('Network error while deleting.');
        }
    };

    const currentUserId = parseInt(localStorage.getItem('userId') || '0'); 

    return (
        <div className="guilds-wrapper">
            <header
                style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <h3>Guild Look Up</h3>
                <Link to="/create-guild">
                    <button
                        style={{
                            backgroundColor: '#68b2b8',
                            color: '#fff',
                            padding: '6px 12px',
                            borderRadius: 4,
                        }}
                    >
                        + Create Guild
                    </button>
                </Link>
            </header>

            <section style={{ marginBottom: '0.5rem' }}>
                <AutoSearchBar
                    query={query}
                    setQuery={setQuery}
                />
            </section>

            <RectContainer
                width="100%"
                height="100%"
            >
                {filteredResults.length === 0 ? (
                    <p style={{ textAlign: 'center', padding: '1rem' }}>
                        No results yet
                    </p>
                ) : (
                    filteredResults.map((guild) => {
                        const isOwner = guild.owner?.id === currentUserId;

                        return (
                            <div
                                key={guild.id}
                                style={{
                                    padding: '0.5rem 0',
                                    borderBottom: '1px solid #444',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '1rem',
                                }}
                            >
                                <div style={{ minWidth: 0 }}>
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {guild.name}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: '.9rem',
                                            color: '#bbb',
                                        }}
                                    >
                                        {guild.realm} — {guild.faction}
                                        {guild.owner ? (
                                            <span
                                                style={{
                                                    marginLeft: 8,
                                                    color: '#9fd',
                                                }}
                                            >
                                                {' '}
                                                (GM: {guild.owner.username})
                                            </span>
                                        ) : null}
                                    </div>
                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        gap: '0.5rem',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Link to={`/guilds/${guild.id}`}>
                                        <button style={smallBtnStyle}>
                                            View
                                        </button>
                                    </Link>

                                    {isOwner && (
                                        <>
                                            <button
                                                style={smallBtnStyle}
                                                onClick={() =>
                                                    navigate(
                                                        `/guilds/${guild.id}/edit`
                                                    )
                                                }
                                            >
                                                Edit
                                            </button>
                                            <button
                                                style={{
                                                    ...smallBtnStyle,
                                                    backgroundColor: '#c05050',
                                                }}
                                                onClick={() =>
                                                    deleteGuild(guild.id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
            </RectContainer>
        </div>
    );
}

// small button style
const smallBtnStyle: React.CSSProperties = {
    backgroundColor: '#2f6b6f',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    padding: '6px 10px',
    cursor: 'pointer',
    fontSize: '0.9rem',
};
