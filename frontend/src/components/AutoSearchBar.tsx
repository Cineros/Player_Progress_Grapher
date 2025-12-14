import React from 'react';
import searchLogo from './search.svg';

interface AutoSearchBarProps {
    query: string;
    setQuery: (value: string) => void;
}

const AutoSearchBar: React.FC<AutoSearchBarProps> = ({ query, setQuery }) => {
    return (
        <div
            style={{
                padding: '4px',
                borderRadius: '4px',
                border: '2px #777777ff inset',
                backgroundColor: '#4d4d4dff',
                display: 'flex',
                justifyContent: 'start',
                gap: '0.5em',
                alignItems: 'center',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                width: '100%',
                boxSizing: 'border-box',
            }}
        >
            <img
                src={searchLogo}
                alt="search icon"
                height={18}
                width={18}
            />
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                    width: '100%',
                    border: 'none',
                    backgroundColor: '#474747',
                    height: 'auto',
                    color: '#fff',
                }}
            />
        </div>
    );
};

export default AutoSearchBar;
