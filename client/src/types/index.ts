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
  tags?: string[];
  comments?: Comment[];
}

export interface User {
  id: string;
  login: string;
  name: string;
  email: string;
  phone: string;
  role?: 'user' | 'host' | 'manager';
  recommendedTags?: string[];
}

export interface BasketProduct {
  count: number;
  product: Product;
}

export interface Basket {
  id: number | string;
  userId: number | string;
  basket: BasketProduct[];
}

export interface PaymentDetails {
  cardNumber?: string;
  cardExpiry?: string;
  cvv?: string;
}

export interface LoginCredentials {
  login: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  name: string;
  email: string;
  phone: string;
}

export interface DeliveryData {
  address: string;
  phone: string;
  email: string;
  paymentMethod: 'card' | 'cash';
  paymentDetails?: PaymentDetails;
}
