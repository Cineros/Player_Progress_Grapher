export function getAccessToken() {
    return localStorage.getItem('accessToken');
}

export function getRefreshToken() {
    return localStorage.getItem('refreshToken');
}

export function setAccessToken(token: string) {
    localStorage.setItem('accessToken', token);
}
