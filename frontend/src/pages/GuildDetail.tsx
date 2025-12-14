import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import PageContainer from '../components/PageContainer';
import RectContainer from '../components/RectContainer';

type GuildMaster = {
    id: number;
    username: string;
    display_name?: string;
    email?: string;
};

type Guild = {
    id: number;
    name: string;
    description?: string;
    realm?: string;
    faction?: string;
    level?: number;
    raid_progression?: string;
    created_at?: string;
    guild_master?: GuildMaster;
    owner?: GuildMaster;
};

export default function GuildDetail() {
    const { guildId } = useParams<{ guildId: string }>();
    const [guild, setGuild] = useState<Guild | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!guildId) return;

        const fetchGuild = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/guilds/${guildId}/`);
                const text = await res.text();
                if (!res.ok) {
                    console.error('Guild detail failed:', res.status, text);
                    throw new Error(
                        text || `Failed to load guild (${res.status})`
                    );
                }
                const data = JSON.parse(text);
                setGuild(data);
            } catch (err: any) {
                console.error(err);
                setError(
                    'Failed to load guild. It may have been deleted or you lack access.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchGuild();
    }, [guildId]);

    const gm = guild?.guild_master || guild?.owner || null;

    return (
        <PageContainer>
            <div
                style={{
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                }}
            >
                {/* Top bar */}
                <header
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: '1rem',
                    }}
                >
                    <div>
                        <h2 style={{ fontSize: '1.8rem' }}>
                            {guild ? guild.name : 'Guild Profile'}
                        </h2>
                        {guild && (
                            <p
                                style={{
                                    marginTop: '0.25rem',
                                    color: '#bbb',
                                    fontSize: '0.9rem',
                                }}
                            >
                                {guild.realm || 'Unknown realm'} —{' '}
                                {guild.faction || 'Faction unknown'}
                            </p>
                        )}
                    </div>

                    <Link
                        to="/pages/guild_profile"
                        className="nav-button"
                    >
                        ← Back to Guilds
                    </Link>
                </header>

                {/* Loading / error state */}
                {loading && (
                    <RectContainer
                        width="100%"
                        height="auto"
                    >
                        <p>Loading guild information…</p>
                    </RectContainer>
                )}

                {error && !loading && (
                    <RectContainer
                        width="100%"
                        height="auto"
                    >
                        <p style={{ color: '#f88' }}>{error}</p>
                    </RectContainer>
                )}

                {/* Main content */}
                {guild && !loading && !error && (
                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '1rem',
                        }}
                    >
                        {/* Left: Core guild info */}
                        <RectContainer
                            width="320px"
                            height="auto"
                            style={{
                                flex: '0 0 320px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.5rem',
                            }}
                        >
                            <h3 style={{ marginBottom: '0.25rem' }}>
                                Guild Overview
                            </h3>

                            <p style={{ fontSize: '0.95rem' }}>
                                <strong>Name:</strong> {guild.name}
                            </p>

                            <p style={{ fontSize: '0.9rem', color: '#ccc' }}>
                                <strong>Realm:</strong>{' '}
                                {guild.realm || 'Unknown'} <br />
                                <strong>Faction:</strong>{' '}
                                {guild.faction || 'Unknown'}
                            </p>

                            {gm && (
                                <p
                                    style={{
                                        fontSize: '0.9rem',
                                        color: '#9fd',
                                    }}
                                >
                                    <strong>Guild Master:</strong>{' '}
                                    {gm.display_name ||
                                        gm.username ||
                                        'Unknown'}
                                </p>
                            )}

                            {guild.created_at && (
                                <p
                                    style={{
                                        fontSize: '0.8rem',
                                        color: '#bbb',
                                    }}
                                >
                                    Created:{' '}
                                    {new Date(
                                        guild.created_at
                                    ).toLocaleString()}
                                </p>
                            )}
                        </RectContainer>

                        {/* Right: Description + progression / future stats */}
                        <div
                            style={{
                                flex: '1 1 280px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1rem',
                            }}
                        >
                            <RectContainer
                                width="100%"
                                height="auto"
                            >
                                <h3 style={{ marginBottom: '0.5rem' }}>
                                    Description
                                </h3>
                                <p
                                    style={{
                                        fontSize: '0.95rem',
                                        lineHeight: 1.4,
                                    }}
                                >
                                    {guild.description &&
                                    guild.description.trim().length > 0
                                        ? guild.description
                                        : 'This guild does not have a description yet.'}
                                </p>
                            </RectContainer>

                            <RectContainer
                                width="100%"
                                height="auto"
                            >
                                <h3 style={{ marginBottom: '0.5rem' }}>
                                    Raid Progression
                                </h3>
                                <p
                                    style={{
                                        fontSize: '0.9rem',
                                        color: '#ccc',
                                    }}
                                >
                                    {typeof guild.raid_progression ===
                                        'string' &&
                                    guild.raid_progression.trim().length > 0
                                        ? guild.raid_progression
                                        : 'Progression info will eventually be pulled from your uploaded raid logs and DPS/HPS trends.'}
                                </p>
                                <ul
                                    style={{
                                        margin: '0.5rem 0 0 1.2rem',
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    <li>
                                        View multi-week DPS/HPS trends on the
                                        Graphs page
                                    </li>
                                    <li>
                                        Compare your guild performance between
                                        tiers
                                    </li>
                                    <li>
                                        Highlight best-performing weeks and
                                        players
                                    </li>
                                </ul>
                            </RectContainer>
                        </div>
                    </div>
                )}
            </div>
        </PageContainer>
    );
}
