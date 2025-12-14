import React from 'react';

interface Update {
    id: number;
    title: string;
    content: string;
    date: string;
    author?: string;
    link?: string;
}

const updatesData: Update[] = [
    {
        id: 1,
        title: 'Website Launch',
        content: 'The website is now live! Expect regular updates and news.',
        date: '11/30/2025',
        author: 'Darius Wolfe',
    },
    {
        id: 2,
        title: 'New Feature: Player Progress Tracker',
        content:
            'You can now track your character progression for your guild with detailed graphs.',
        date: '11/29/2025',
        author: 'Darius Wolfe',
    },
    {
        id: 3,
        title: 'Backend Update',
        content: 'Improved news fetching and caching for faster load times.',
        date: '11/28/2025',
        author: 'Darius Wolfe',
    },
];

const Updates: React.FC = () => {
    return (
        <section style={{ padding: '0 1rem' }}>
            <h3>Updates</h3>
            {updatesData.map((update) => (
                <article
                    key={update.id}
                    style={{
                        marginBottom: '1.5rem',
                        borderBottom: '1px solid #ccc',
                        paddingBottom: '1rem',
                    }}
                >
                    <h4>{update.title}</h4>
                    <small>
                        {update.date} {update.author && `• by ${update.author}`}
                    </small>
                    <p>{update.content}</p>
                    {update.link && (
                        <a
                            href={update.link}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Read more
                        </a>
                    )}
                </article>
            ))}
        </section>
    );
};

export default Updates;
