export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
  description: string;
  category: string;
}

export interface CartProduct {
  id: number;
  title: string;
  price: number;
  image: string;
}

export interface CartItem extends CartProduct {
  quantity: number;
}
