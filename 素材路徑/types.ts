export interface ShopItem {
  item_name: string;
  price: number;
  npc_name: string;
  city: string;
  location: string;
  full_location_raw: string; // For debugging or full display
}

// Keyed by item_name for O(1) lookup during optimization
export type ShopDataMap = Map<string, ShopItem[]>;

export interface CartItem {
  item_name: string;
  quantity: number;
  price: number; // Unit price (assuming consistent across NPCs for this tool's logic, or taking the found price)
}

export interface OptimizationResult {
  totalShops: number;
  totalCost: number;
  routes: RouteStep[];
}

export interface RouteStep {
  npc_name: string;
  city: string;
  location: string;
  items_to_buy: {
    name: string;
    quantity: number;
    unit_price: number;
    cost: number;
  }[];
  subtotal: number;
}