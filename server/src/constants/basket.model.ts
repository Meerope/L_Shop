import type { Product } from "./product.model.ts";

export interface Basket {
    id: number | string;
    userId: number | string;
    basket: BasketItem[];
}

export interface BasketItem {
    count: number;
    product: Product;
}
