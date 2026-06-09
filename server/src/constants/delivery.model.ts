import { BasketItem } from "./basket.model.ts";

export interface PaymentDetails {
    cardNumber?: string;
    cardExpiry?: string;
    cvv?: string;
}

export interface Delivery {
    id: string;
    userId: string;
    items: BasketItem[];
    totalPrice: number;
    address: string;
    phone: string;
    email: string;
    paymentMethod: 'card' | 'cash';
    paymentDetails?: PaymentDetails;
    date: string;
}
