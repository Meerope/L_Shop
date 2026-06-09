export interface ProductRating {
    rate: number;
    count: number;
}

export interface Comment {
    id: string;
    userId: string;
    userName: string;
    text: string;
    rating: number;
    date: string;
}

export interface Product {
    id: string;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating: ProductRating;
    available: boolean;
    tags?: string[]; // Adding tags for recommendations (ЛР15-16)
    comments?: Comment[]; // Adding comments for product reviews (ЛР15-16)
}
