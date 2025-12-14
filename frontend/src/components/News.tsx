import React, { useEffect, useState } from 'react';
import { NewsItem } from '../types';

type ApiNewsItem = {
    id: number;
    title: string;
    body: string;
    published_at: string | null;
    created_at: string;
    is_draft: boolean;
};

const News: React.FC = () => {
    const [articles, setArticles] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNews = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch('http://localhost:8000/api/news/', {
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!res.ok) {
                throw new Error(`Failed to fetch news (status ${res.status})`);
            }

            const data: ApiNewsItem[] = await res.json();

            const mapped: NewsItem[] = data
                .filter((item) => !item.is_draft)
                .map((item) => {
                    const date = item.published_at || item.created_at;

                    // Extract link from body
                    let link: string | undefined = undefined;
                    const match = item.body.match(
                        /Source:\s*(https?:\/\/\S+)/i
                    );
                    if (match) {
                        link = match[1];
                    }

                    return {
                        id: item.id,
                        title: item.title,
                        content: item.body.replace(/Source:.*/i, '').trim(),
                        date,
                        author: undefined,
                        link,
                    };
                });

            setArticles(mapped);
        } catch (err: any) {
            console.error('[News] Failed to fetch news:', err);
            setError(err.message || 'Failed to load news');
            setArticles([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNews();
    }, []);

    if (loading) {
        return (
            <section>
                <h3>News</h3>
                <p>Loading latest news…</p>
            </section>
        );
    }

    if (error) {
        return (
            <section>
                <h3>News</h3>
                <p style={{ color: 'salmon' }}>Error: {error}</p>
            </section>
        );
    }

    if (!articles.length) {
        return (
            <section>
                <h3>News</h3>
                <p>No news items yet.</p>
            </section>
        );
    }

    return (
        <section>
            <h3>News</h3>
            <div className="news-list">
                {articles.map((post) => (
                    <article
                        key={post.id}
                        className="news-item"
                    >
                        <h4>
                            {post.link ? (
                                <a
                                    href={post.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        color: '#4da3ff',
                                        textDecoration: 'none',
                                        fontWeight: '600',
                                    }}
                                    onMouseEnter={(e) =>
                                        (e.currentTarget.style.textDecoration =
                                            'underline')
                                    }
                                    onMouseLeave={(e) =>
                                        (e.currentTarget.style.textDecoration =
                                            'none')
                                    }
                                >
                                    {post.title}
                                </a>
                            ) : (
                                post.title
                            )}
                        </h4>
                        <div className="meta">
                            {post.date
                                ? new Date(post.date).toLocaleString()
                                : 'Unknown date'}
                        </div>
                        <p>{post.content}</p>
                    </article>
                ))}
            </div>
        </section>
    );
};

export default News;
