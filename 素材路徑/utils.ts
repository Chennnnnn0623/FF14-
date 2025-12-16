import { ShopItem, CartItem, OptimizationResult, RouteStep } from './types';

export const calculateOptimalPath = (
  allShopData: ShopItem[],
  cart: CartItem[]
): OptimizationResult => {
  // 1. Identify valid needs (quantity > 0)
  const needs = new Map<string, number>();
  cart.forEach(c => {
    if (c.quantity > 0) needs.set(c.item_name, c.quantity);
  });

  const routeSteps: RouteStep[] = [];
  let totalCost = 0;

  // 2. Pre-process data: Group items by NPC (Signature: Name + City + Location)
  const npcInventory = new Map<string, { info: ShopItem, items: Map<string, number> }>();

  allShopData.forEach(item => {
    const npcKey = `${item.city}|${item.npc_name}|${item.location}`;
    if (!npcInventory.has(npcKey)) {
      npcInventory.set(npcKey, { info: item, items: new Map() });
    }
    npcInventory.get(npcKey)?.items.set(item.item_name, item.price);
  });

  // 3. Greedy Set Cover Loop
  // While we still have needs...
  while (needs.size > 0) {
    let bestNPCKey: string | null = null;
    let maxCoverCount = -1;
    // Tie-breaking: if cover count is equal, prefer the one with more distinct items total (heuristic for hub density) or random
    
    // Evaluate all NPCs
    for (const [key, data] of npcInventory.entries()) {
      let coverCount = 0;
      
      // Calculate how many *currently needed* items this NPC sells
      for (const neededItem of needs.keys()) {
        if (data.items.has(neededItem)) {
          coverCount++;
        }
      }

      if (coverCount > maxCoverCount) {
        maxCoverCount = coverCount;
        bestNPCKey = key;
      }
    }

    if (!bestNPCKey || maxCoverCount === 0) {
      // Impossible to fulfill remaining needs (shouldn't happen with valid data)
      break; 
    }

    // 4. "Buy" from the Best NPC
    const chosenNPC = npcInventory.get(bestNPCKey)!;
    const buyingFromThisNPC: { name: string; quantity: number; unit_price: number; cost: number }[] = [];
    let npcSubtotal = 0;

    // Iterate needs to see what we can cross off
    // We use Array.from to avoid iterator invalidation issues while deleting keys
    const currentNeeds = Array.from(needs.entries());
    
    for (const [itemName, qty] of currentNeeds) {
      if (chosenNPC.items.has(itemName)) {
        const price = chosenNPC.items.get(itemName)!;
        const cost = price * qty;
        
        buyingFromThisNPC.push({
          name: itemName,
          quantity: qty,
          unit_price: price,
          cost: cost
        });

        npcSubtotal += cost;
        needs.delete(itemName); // Remove from master needs list
      }
    }

    totalCost += npcSubtotal;
    routeSteps.push({
      npc_name: chosenNPC.info.npc_name,
      city: chosenNPC.info.city,
      location: chosenNPC.info.location,
      items_to_buy: buyingFromThisNPC,
      subtotal: npcSubtotal
    });
  }

  return {
    totalShops: routeSteps.length,
    totalCost: totalCost,
    routes: routeSteps
  };
};