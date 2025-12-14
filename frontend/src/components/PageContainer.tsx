import React, { ReactNode, CSSProperties } from 'react';

interface PageContainerProps {
    children: ReactNode;
}

const PageContainer: React.FC<PageContainerProps> = ({ children }) => {
    const style: CSSProperties = {
        padding: '0 10px',
        minHeight: '100vh',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'center',
    };

    return <div style={style}>{children}</div>;
};

export default PageContainer;
