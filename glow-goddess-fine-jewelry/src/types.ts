export interface Product {
  id: string;
  name: string;
  price: string;
  description: string;
  longDescription: string;
  material: string;
  carat: string;
  imageUrl: string;
  imageUrls?: string[];
  features: string[];
  dimensions: string;
  category: "rings" | "necklaces" | "bracelets" | "earrings";
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  likes: string;
  caption: string;
  date: string;
}

export interface Testimonial {
  id: string;
  author: string;
  location: string;
  text: string;
  rating: number;
}
