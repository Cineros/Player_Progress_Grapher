import React, { useState, useEffect } from 'react';
import RectContainer from '../components/RectContainer';
import PageContainer from '../components/PageContainer';
import GuildSelector from '../components/GuildSelector';
import GraphDisplay from '../components/GraphDisplay';
import GuildLogUploadForm from '../components/GuildLogUploadForm';

type MetricKey = 'DPS' | 'HPS' | 'iLvl' | 'Damage Done';

interface MetricData {
    labels: (string | number)[];
    datasets: any[]; 
}

type GraphApiResponse = Record<MetricKey, MetricData>;

export default function Graphs() {
    const [selectedGuild, setSelectedGuild] = useState<string | number | null>(
        null
    );
    const [graphData, setGraphData] = useState<GraphApiResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const metrics: MetricKey[] = ['DPS', 'HPS', 'iLvl', 'Damage Done'];

    useEffect(() => {
        if (!selectedGuild) {
            setGraphData(null);
            return;
        }

        setLoading(true);
        setError(null);

        const guildId = String(selectedGuild);
        const url = `/api/guilds/${guildId}/graphs/`;

        console.log('Fetching graphs from:', url);

        fetch(url)
            .then(async (res) => {
                const text = await res.text();
                console.log('Graphs response status:', res.status);
                console.log('Graphs response body:', text);

                if (!res.ok) {
                    throw new Error(text || `HTTP ${res.status}`);
                }

                const json = JSON.parse(text);
                setGraphData(json);
            })
            .catch((err) => {
                console.error('Error loading graphs:', err);
                setError('Failed to load graphs.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [selectedGuild, refreshKey]);

    return (
        <PageContainer>
            <div
                style={{
                    width: '90%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                }}
            >
                <RectContainer
                    width="100%"
                    height="auto"
                    style={{
                        marginBottom: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem',
                        padding: '0 1rem',
                    }}
                >
                    <GuildSelector
                        selectedGuild={selectedGuild}
                        setSelectedGuild={setSelectedGuild}
                    />
                    <GuildLogUploadForm
                        selectedGuild={selectedGuild}
                        onUploadSuccess={() => setRefreshKey((k) => k + 1)}
                    />
                </RectContainer>

                {/* Global status */}
                {loading && <p style={{ color: 'white' }}>Loading graphs…</p>}
                {error && <p style={{ color: 'red' }}>{error}</p>}
                {!loading && !error && !selectedGuild && (
                    <p style={{ color: 'gray' }}>
                        Select a guild to load graphs.
                    </p>
                )}

                {/* Graphs 2x2 grid */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gridTemplateRows: '1fr 1fr',
                        gap: '1rem',
                        flex: 1,
                        height: 'calc(100% - 100px)',
                    }}
                >
                    {metrics.map((metric) => {
                        const metricData =
                            graphData && graphData[metric]
                                ? graphData[metric]
                                : null;

                        return (
                            <RectContainer
                                key={metric}
                                style={{ width: '100%', height: '100%' }}
                            >
                                <h3>{metric}</h3>

                                {loading && (
                                    <p style={{ color: 'gray' }}>Loading…</p>
                                )}

                                {!loading &&
                                    !error &&
                                    selectedGuild &&
                                    metricData &&
                                    metricData.labels.length > 0 && (
                                        <GraphDisplay
                                            type="line"
                                            data={metricData}
                                            title={metric}
                                        />
                                    )}

                                {!loading &&
                                    !error &&
                                    selectedGuild &&
                                    (!metricData ||
                                        metricData.labels.length === 0) && (
                                        <p style={{ color: 'gray' }}>
                                            No data available for this metric.
                                        </p>
                                    )}

                                {!selectedGuild && (
                                    <p style={{ color: 'gray' }}>
                                        Select a guild to see this graph.
                                    </p>
                                )}
                            </RectContainer>
                        );
                    })}
                </div>
            </div>
        </PageContainer>
    );
}
