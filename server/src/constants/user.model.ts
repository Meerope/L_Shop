export interface User {
    id: string;
    login: string;
    name: string;
    password: string;
    email: string;
    phone: string;
    role?: 'user' | 'host' | 'manager'; // Adding role field for ЛР15-16
    recommendedTags?: string[]; // Adding recommendedTags field for ЛР15-16 recommendations
}
