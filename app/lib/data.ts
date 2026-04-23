export interface Product {
  id: string;
  name: string;
  category: string;
  defaultCogs: number; // Cost of Goods Sold
  suggestedPrice: number;
  platformFeePercent: number;
  operationalCost: number;
  description: string;
}

export const mockProducts: Product[] = [
  {
    id: "p1",
    name: "Premium Silk Hijab",
    category: "Fashion",
    defaultCogs: 25000,
    suggestedPrice: 85000,
    platformFeePercent: 6,
    operationalCost: 5000,
    description: "High-quality silk hijab with a soft finish. Popular for formal occasions."
  },
  {
    id: "p2",
    name: "Organic Coffee Beans (250g)",
    category: "F&B",
    defaultCogs: 45000,
    suggestedPrice: 120000,
    platformFeePercent: 4,
    operationalCost: 8000,
    description: "Single-origin Arabica beans, medium roast. Sustainably sourced."
  },
  {
    id: "p3",
    name: "Wireless Charging Pad",
    category: "Electronics",
    defaultCogs: 95000,
    suggestedPrice: 249000,
    platformFeePercent: 8,
    operationalCost: 15000,
    description: "Fast-charging 15W Qi-compatible pad with a sleek aluminum base."
  },
  {
    id: "p4",
    name: "Minimalist Desk Lamp",
    category: "Home",
    defaultCogs: 120000,
    suggestedPrice: 380000,
    platformFeePercent: 5,
    operationalCost: 20000,
    description: "Adjustable LED lamp with 3 color temperatures and touch control."
  }
];
