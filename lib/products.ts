export type Product = {
  id: string;
  name: string;
  priceCents: number;
};

export const PRODUCTS: Product[] = [
  { id: "notebook", name: "Notebook", priceCents: 450 },
  { id: "pen", name: "Pen", priceCents: 125 },
  { id: "backpack", name: "Backpack", priceCents: 3999 },
  { id: "water-bottle", name: "Water bottle", priceCents: 1200 },
  { id: "desk-lamp", name: "Desk lamp", priceCents: 2475 },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
