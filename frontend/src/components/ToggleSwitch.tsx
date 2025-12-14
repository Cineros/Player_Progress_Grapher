import React, { useEffect, useState } from 'react';

interface ToggleSwitchProps {
    id?: string;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ id = 'dark-toggle' }) => {
    const [dark, setDark] = useState<boolean>(() => {
        try {
            const saved = sessionStorage.getItem('darkMode');
            return saved ? JSON.parse(saved) : false;
        } catch {
            return false;
        }
    });

    useEffect(() => {
        if (dark) document.body.classList.add('dark-mode');
        else document.body.classList.remove('dark-mode');

        try {
            sessionStorage.setItem('darkMode', JSON.stringify(dark));
        } catch {}
    }, [dark]);

    const toggleDark = () => setDark((prev) => !prev);

    return (
        <button
            id={id}
            onClick={toggleDark}
            className={`toggle-button ${dark ? 'on' : 'off'}`}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={dark}
        >
            {dark ? '🌙' : '🌞'}
        </button>
    );
};

export default ToggleSwitch;
