import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

interface GuildData {
    id: number;
    name: string;
    realm: string;
    faction: string;
    owner: { id: number; username: string };
}

interface CreateGuildFormProps {
    onGuildCreated?: (guild: GuildData) => void;
}

const CreateGuildForm: React.FC<CreateGuildFormProps> = ({
    onGuildCreated,
}) => {
    const { accessToken } = useAuth();
    const [name, setName] = useState('');
    const [realm, setRealm] = useState('');
    const [faction, setFaction] = useState('Alliance');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            const res = await fetch('/api/guilds/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(accessToken
                        ? { Authorization: `Bearer ${accessToken}` }
                        : {}),
                },
                body: JSON.stringify({ name, realm, faction }),
            });

            if (res.ok) {
                const data: GuildData = await res.json();
                setMessage('Guild created!');
                setName('');
                setRealm('');
                setFaction('Alliance');
                onGuildCreated?.(data);
            } else {
                const data = await res.json().catch(() => ({}));
                const msg =
                    data.detail ||
                    Object.values(data).flat().join(' ') ||
                    'Error creating guild.';
                setMessage(msg);
            }
        } catch (err) {
            setMessage('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
        >
            <input
                placeholder="Guild Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
            />
            <input
                placeholder="Realm"
                value={realm}
                onChange={(e) => setRealm(e.target.value)}
                required
            />
            <select
                value={faction}
                onChange={(e) => setFaction(e.target.value)}
            >
                <option value="Alliance">Alliance</option>
                <option value="Horde">Horde</option>
            </select>
            <button
                type="submit"
                disabled={loading}
            >
                {loading ? 'Creating...' : 'Create Guild'}
            </button>
            {message && <p>{message}</p>}
        </form>
    );
};

export default CreateGuildForm;
