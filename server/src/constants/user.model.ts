export interface RecommendedTag {
    tag: string;
    likedAt: string; // ISO string to track time decay
}

export interface User {
    id: string;
    login: string;
    name: string;
    password: string;
    email: string;
    phone: string;
    role?: 'user' | 'host' | 'manager';
    recommendedTags?: RecommendedTag[];
}
