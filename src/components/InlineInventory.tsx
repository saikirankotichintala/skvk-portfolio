"use client";
import { useEffect, useReducer } from "react";
import { RotateCcw, ArrowRight } from "lucide-react";
import { initialInventory, inventoryReducer } from "@/lib/inventory";
export default function InlineInventory() {
  const [state, dispatch] = useReducer(inventoryReducer, initialInventory);
  useEffect(() => {
    window.dispatchEvent(
      new window.CustomEvent("portfolio:inventory", {
        detail: { sale: state.sale, stock: state.stock },
      }),
    );
  }, [state.sale, state.stock]);
  return (
    <div className="inline-inventory">
      <span className="eyebrow">SAMPLE INVENTORY · 1 JUN 2026</span>
      <div className="inline-batches">
        <span>A / {state.stock[0]} units</span>
        <span>B / {state.stock[1]} units</span>
        <span>C / {state.stock[2]} expired</span>
      </div>
      <div className="actions">
        <button
          className="primary small"
          onClick={() => dispatch({ type: "sale" })}
        >
          Simulate one sale <ArrowRight size={13} />
        </button>
        <button
          className="icon-button"
          aria-label="Reset sample inventory"
          onClick={() => dispatch({ type: "reset" })}
        >
          <RotateCcw size={14} />
        </button>
      </div>
      <p role="status">
        {state.receipt === initialInventory.receipt
          ? "Sell one unit to see which available batch FIFO selects."
          : state.receipt}
      </p>
    </div>
  );
}
