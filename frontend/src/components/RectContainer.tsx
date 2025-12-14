import React, { CSSProperties, ReactNode } from 'react';

interface RectContainerProps {
    width?: string | number;
    height?: string | number;
    children: ReactNode;
    style?: CSSProperties;
}

const RectContainer: React.FC<RectContainerProps> = ({
    width,
    height,
    children,
    style: customStyle = {},
}) => {
    const style: CSSProperties = {
        width: width || 'auto',
        height: height || 'auto',
        backgroundColor: 'rgb(65, 65, 65)',
        color: 'white',
        borderRadius: 8,
        padding: 8,
        boxSizing: 'border-box',
        overflowY: 'auto',
        borderWidth: 5,
        borderStyle: 'inset',
        borderColor: '#68b2b8ff',
        ...customStyle,
    };

    return <div style={style}>{children}</div>;
};

export default RectContainer;
