export type NewsItem = {
    id: number;
    title: string;
    content: string;
    date: string;
    author?: string;
    link?: string; 
};

export interface Player {
    id: number;
    character_name: string;
    server: string;
    guild?: number;
    stats: Record<string, number>;
}

export interface BlogPost {
    id: number;
    title: string;
    content: string;
    created_at: string;
}

export interface Comment {
    id: number;
    content: string;
    author_username: string;
    date_created: string;
}

export interface BlogPost {
    id: number;
    title: string;
    content: string;
    author_username: string;
    date_created: string;
    likes: number;
    dislikes: number;
    comments: Comment[];
}
