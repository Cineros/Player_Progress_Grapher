import React, { useState, useEffect } from 'react';

interface Guild {
    id: number;
    name: string;
    realm?: string;
    faction?: string;
    owner?: { id: number; username: string };
}

interface GuildSelectorProps {
    selectedGuild: string | number | null;
    setSelectedGuild: React.Dispatch<
        React.SetStateAction<string | number | null>
    >;
    guilds?: Guild[];
}

const GuildSelector: React.FC<GuildSelectorProps> = ({
    selectedGuild,
    setSelectedGuild,
    guilds: preloadedGuilds,
}) => {
    const [guilds, setGuilds] = useState<Guild[]>(preloadedGuilds || []);
    const [search, setSearch] = useState('');

    // Fetch guilds if not preloaded
    useEffect(() => {
        if (preloadedGuilds && preloadedGuilds.length > 0) {
            setGuilds(preloadedGuilds);
            return;
        }

        const fetchGuilds = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/guilds/');
                const data: Guild[] = await res.json();
                setGuilds(data);
            } catch (err) {
                console.error('Failed to fetch guilds:', err);
                setGuilds([]);
            }
        };

        fetchGuilds();
    }, [preloadedGuilds]);

    const filteredGuilds = guilds.filter((g) =>
        g.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div
            style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
            }}
        >
            <input
                type="text"
                placeholder="Search guild..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid #68b2b8',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--fg-input)',
                }}
            />

            <select
                value={selectedGuild ?? ''}
                onChange={(e) => setSelectedGuild(e.target.value || null)}
                style={{
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid #68b2b8',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--fg-input)',
                    minWidth: '200px',
                }}
            >
                <option value="">Select a guild</option>
                {filteredGuilds.map((guild) => (
                    <option
                        key={guild.id}
                        value={guild.id}
                    >
                        {guild.name}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default GuildSelector;
