import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';

interface LoginArgs {
    emailOrUsername: string;
    password: string;
}

interface AuthUser {
    id: number;
    username: string;
    display_name?: string;
    email: string;
    [key: string]: any;
}

interface AuthContextType {
    isAuthenticated: boolean;
    accessToken: string | null;
    user: AuthUser | null;
    loading: boolean;
    login: (args: LoginArgs) => Promise<{ ok: boolean; error?: any }>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [accessToken, setAccessToken] = useState<string | null>(() =>
        localStorage.getItem('accessToken')
    );
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const isAuthenticated = !!accessToken;

    // Helper to load the current user from the backend
    const fetchCurrentUser = async (token: string | null) => {
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/profiles/me/', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                console.warn('Failed to fetch current user:', res.status);
                // Keep the token; just don't set a user
                setUser(null);
                setLoading(false);
                return;
            }

            const data = await res.json();
            setUser(data);
        } catch (err) {
            console.error('Error fetching current user:', err);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // On mount, and when accessToken changes, try to load the current user
    useEffect(() => {
        if (accessToken) {
            fetchCurrentUser(accessToken);
        } else {
            setUser(null);
            setLoading(false);
        }
    }, [accessToken]);

    const login = async ({ emailOrUsername, password }: LoginArgs) => {
        try {
            let username = emailOrUsername;
            if (emailOrUsername.includes('@')) {
                username = emailOrUsername.split('@')[0];
            }

            const res = await fetch('/api/auth/token/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    password,
                }),
            });

            const text = await res.text();
            if (!res.ok) {
                let error: any = text;
                try {
                    error = JSON.parse(text);
                } catch {
                    // ignore JSON parse error, keep raw text
                }
                console.error('Login error:', res.status, error);
                return { ok: false, error };
            }

            const data = JSON.parse(text);
            localStorage.setItem('accessToken', data.access);
            localStorage.setItem('refreshToken', data.refresh);
            setAccessToken(data.access);

            await fetchCurrentUser(data.access);

            return { ok: true };
        } catch (err) {
            console.error('Login network error:', err);
            return { ok: false, error: 'Network error' };
        }
    };

    const logout = () => {
        setAccessToken(null);
        setUser(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    };

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                accessToken,
                user,
                loading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return ctx;
};
