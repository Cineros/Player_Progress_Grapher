import React from 'react';
import PageContainer from '../components/PageContainer';
import RectContainer from '../components/RectContainer';
import CreateGuildForm from '../components/CreateGuildForm';

export default function CreateGuild() {
    const handleGuildCreated = (data: any) => {
        alert(`Guild "${data.name}" created successfully!`);
    };

    return (
        <PageContainer>
            <div style={{ width: '80%', margin: 'auto' }}>
                <h2>Create a New Guild</h2>
                <RectContainer
                    width="100%"
                    height="auto"
                >
                    <CreateGuildForm onGuildCreated={handleGuildCreated} />
                </RectContainer>
            </div>
        </PageContainer>
    );
}
