import React from 'react';
import Blog from '../components/Blog';
import RectContainer from '../components/RectContainer';
import LeaderBoard from '../components/LeaderBoard';
import News from '../components/News';
import Updates from '../components/Updates';
import PageContainer from '../components/PageContainer';

export default function Home() {
    return (
        <PageContainer>
            <div
                style={{
                    width: '80%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    height: '100%',
                }}
            >
                <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    Welcome to the Player Progress Graphing WebApp
                </h2>

                <div
                    style={{
                        display: 'flex',
                        gap: '1rem',
                        flex: 1,
                    }}
                >
                    {/* Left column */}
                    <div
                        style={{
                            flex: 3,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                        }}
                    >
                        <RectContainer
                            style={{ height: '800px', width: '100%' }}
                        >
                            <Blog />
                        </RectContainer>

                        <RectContainer style={{ flex: 5, width: '100%' }}>
                            <News />
                        </RectContainer>

                        <RectContainer style={{ flex: 5, width: '100%' }}>
                            <Updates />
                        </RectContainer>
                    </div>

                    {/* Right column */}
                    <div style={{ flex: '0 0 450px' }}>
                        <RectContainer
                            style={{ height: '100%', width: '100%' }}
                        >
                            <LeaderBoard />
                        </RectContainer>
                    </div>
                </div>
            </div>
        </PageContainer>
    );
}
