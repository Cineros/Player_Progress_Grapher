import React, { useState } from 'react';
import { apiFetch } from '../api/api';

interface GuildLogUploadFormProps {
    selectedGuild: string | number | null;
    onUploadSuccess?: () => void;
}

export default function GuildLogUploadForm({
    selectedGuild,
    onUploadSuccess,
}: GuildLogUploadFormProps) {
    const [file, setFile] = useState<File | null>(null);
    const [kind, setKind] = useState<'damage' | 'healing'>('damage');
    const [message, setMessage] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');

        if (!selectedGuild) {
            setMessage('Please select a guild first.');
            return;
        }

        if (!file) {
            setMessage('Please choose a CSV file to upload.');
            return;
        }

        const formData = new FormData();
        formData.append('guild', String(selectedGuild));
        formData.append('kind', kind);
        formData.append('file', file);

        setLoading(true);
        try {
            // apiFetch will automatically attach Authorization: Bearer <accessToken>
            await apiFetch('/api/guild-logs/upload/', {
                method: 'POST',
                body: formData,
            });

            setMessage('Upload successful!');
            setFile(null);
            if (onUploadSuccess) onUploadSuccess();
        } catch (err: any) {
            console.error('Upload failed', err);
            // err may be a Response-like error from apiFetch;
            setMessage(
                'Error uploading log. Check file format and permissions.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
                alignItems: 'center',
                marginTop: '0.75rem',
            }}
        >
            <label style={{ color: '#fff', fontSize: '0.9rem' }}>
                Type:
                <select
                    value={kind}
                    onChange={(e) =>
                        setKind(e.target.value as 'damage' | 'healing')
                    }
                    style={{ marginLeft: '0.5rem' }}
                >
                    <option value="damage">Damage</option>
                    <option value="healing">Healing</option>
                </select>
            </label>

            <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                style={{ color: '#fff' }}
            />

            <button
                type="submit"
                disabled={loading}
                style={{ padding: '0.3rem 0.8rem' }}
            >
                {loading ? 'Uploading…' : 'Upload CSV'}
            </button>

            {message && (
                <span
                    style={{
                        marginLeft: '0.5rem',
                        fontSize: '0.85rem',
                        color: '#ddd',
                    }}
                >
                    {message}
                </span>
            )}
        </form>
    );
}
