import React, { useState, useEffect } from 'react';
import { apiFetch, apiPost } from '../api/api';
import { BlogPost, Comment } from '../types';

const Blog: React.FC = () => {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [newTitle, setNewTitle] = useState<string>('');
    const [newContent, setNewContent] = useState<string>('');

    const fetchPosts = async () => {
        try {
            const data = await apiFetch<BlogPost[]>('/api/blog/');
            setPosts(data);
        } catch (err) {
            console.error('Failed to fetch posts:', err);
        }
    };

    const handlePostSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim() || !newContent.trim()) return;

        try {
            await apiPost('/api/blog/', {
                title: newTitle,
                content: newContent,
            });
            setNewTitle('');
            setNewContent('');
            fetchPosts();
        } catch (err) {
            console.error('Failed to create post:', err);
        }
    };

    const handleReaction = async (postId: number, reaction: number) => {
        try {
            await apiPost('/api/reactions/', { post: postId, reaction });
            fetchPosts();
        } catch (err) {
            console.error('Failed to submit reaction:', err);
        }
    };

    const handleCommentSubmit = async (postId: number, content: string) => {
        try {
            await apiPost('/api/comments/', { post: postId, content });
            fetchPosts();
        } catch (err) {
            console.error('Failed to submit comment:', err);
        }
    };

    return (
        <section className="blog-section">
            <h3>Blog</h3>

            <form
                onSubmit={handlePostSubmit}
                className="blog-new-post"
            >
                <input
                    type="text"
                    placeholder="Title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                />
                <textarea
                    placeholder="Content"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    required
                />
                <button type="submit">Post</button>
            </form>

            {posts.map((post) => (
                <article
                    key={post.id}
                    className="blog-post"
                >
                    <h4>{post.title}</h4>
                    <small>
                        By {post.author_username} on{' '}
                        {new Date(post.date_created).toLocaleDateString()}
                    </small>
                    <p>{post.content}</p>

                    <div className="blog-actions">
                        <button onClick={() => handleReaction(post.id, 1)}>
                            👍 {post.likes}
                        </button>
                        <button onClick={() => handleReaction(post.id, -1)}>
                            👎 {post.dislikes}
                        </button>
                    </div>

                    <div className="comment-section">
                        {post.comments.map((comment) => (
                            <div key={comment.id}>
                                <small>{comment.author_username}:</small>{' '}
                                {comment.content}
                            </div>
                        ))}
                        <AddComment
                            postId={post.id}
                            onSubmit={handleCommentSubmit}
                        />
                    </div>
                </article>
            ))}
        </section>
    );
};

interface AddCommentProps {
    postId: number;
    onSubmit: (postId: number, content: string) => void;
}

const AddComment: React.FC<AddCommentProps> = ({ postId, onSubmit }) => {
    const [content, setContent] = useState<string>('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;
        onSubmit(postId, content);
        setContent('');
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="comment-form"
        >
            <input
                type="text"
                placeholder="Add a comment..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
            />
            <button type="submit">Comment</button>
        </form>
    );
};

export default Blog;
