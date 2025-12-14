import React from 'react';

interface LeaderBoardProps {
    // Placeholder
}

const LeaderBoard: React.FC<LeaderBoardProps> = () => {
    return (
        <div>
            <section style={{ padding: '2px' }}>
                <h3 style={{ textAlign: 'center' }}>Leaderboard</h3>
                <p style={{ textAlign: 'center', color: '#888' }}>
                    Leaderboard will appear here once backend is ready.
                </p>
            </section>
        </div>
    );
};

export default LeaderBoard;
