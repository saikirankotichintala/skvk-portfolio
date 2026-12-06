export const batches = [
  {
    id: "A",
    received: "2 Apr 2026",
    expires: "31 Dec 2026",
    units: 2,
    expired: false,
  },
  {
    id: "B",
    received: "8 Apr 2026",
    expires: "30 Sep 2026",
    units: 3,
    expired: false,
  },
  {
    id: "C",
    received: "1 Apr 2026",
    expires: "15 May 2026",
    units: 1,
    expired: true,
  },
];
export const initialInventory = {
  stock: [2, 3, 1],
  selected: 0,
  sale: 0,
  sold: -1,
  receipt:
    "Select a carton to inspect its batch. Try a sale to see FIFO in practice.",
};
export function inventoryReducer(
  state: typeof initialInventory,
  action: { type: "sale" | "reset" | "select"; index?: number },
) {
  if (action.type === "reset")
    return {
      ...initialInventory,
      stock: [2, 3, 1],
      receipt: "Inventory restored. Six units, including one expired carton.",
    };
  if (action.type === "select")
    return { ...state, selected: action.index ?? 0 };
  const index = state.stock.findIndex(
    (count, i) => count > 0 && !batches[i].expired,
  );
  if (index === -1)
    return {
      ...state,
      receipt:
        "No sellable stock remains. Batch C is still here because expired stock cannot be sold.",
    };
  return {
    stock: state.stock.map((count, i) => (i === index ? count - 1 : count)),
    selected: index,
    sold: index,
    sale: state.sale + 1,
    receipt:
      index === 0
        ? "Sold from A. It arrived before B. C has expired."
        : "Sold from B. A is depleted. C has expired.",
  };
}
