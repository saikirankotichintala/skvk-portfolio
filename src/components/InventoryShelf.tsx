"use client";
import dynamic from "next/dynamic";
import {
  Component,
  ReactNode,
  useCallback,
  useEffect,
  useReducer,
  useState,
} from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, Box, Rows3 } from "lucide-react";
import { batches, initialInventory, inventoryReducer } from "@/lib/inventory";
const ShelfScene = dynamic(() => import("./ShelfScene"), { ssr: false });
class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function InventoryShelf({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [state, dispatch] = useReducer(inventoryReducer, initialInventory);
  const [mode, setMode] = useState<"3d" | "2d">("3d");
  const [supported, setSupported] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(0);
  const reduced = useReducedMotion();
  const onReady = useCallback(() => setReady(true), []);
  const onError = useCallback(() => {
    setSupported(false);
    setMode("2d");
  }, []);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupported(Boolean(context));
      if (!context) setMode("2d");
    } catch {
      setMode("2d");
    }
  }, []);
  const selected = batches[state.selected];
  return (
    <div className={`inventory ${compact ? "compact" : ""}`}>
      <div className="lab-top">
        <span>
          <i /> INTERACTIVE WORKBENCH / 001
        </span>
        <div className="view-switch" aria-label="Inventory view">
          <button
            aria-pressed={mode === "3d"}
            disabled={!supported}
            onClick={() => setMode("3d")}
          >
            <Box size={12} /> 3D
          </button>
          <button aria-pressed={mode === "2d"} onClick={() => setMode("2d")}>
            <Rows3 size={12} /> List
          </button>
        </div>
      </div>
      <div
        className={`shelf-stage live-stage ${mode === "2d" ? "list-mode" : ""}`}
      >
        {mode === "3d" && supported && (
          <div
            className={`scene-canvas ${ready ? "ready" : ""}`}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              zIndex: 1,
            }}
          >
            <SceneBoundary onError={onError}>
              <ShelfScene
                key={view}
                stock={state.stock}
                selected={state.selected}
                sale={state.sale}
                sold={state.sold}
                reduced={Boolean(reduced)}
                onSelect={(index) => dispatch({ type: "select", index })}
                onReady={onReady}
              />
            </SceneBoundary>
          </div>
        )}
        {(mode === "2d" || !ready || !supported) && (
          <div className={`batch-list ${mode === "3d" ? "scene-preview" : ""}`}>
            {batches.map((batch, index) => (
              <button
                key={batch.id}
                aria-pressed={state.selected === index}
                onClick={() => dispatch({ type: "select", index })}
              >
                <b>{batch.id}</b>
                <span>
                  {batch.expired
                    ? "Expired 15 May"
                    : `Received ${batch.received}`}
                  <small>
                    {batch.expired
                      ? "Excluded from sales"
                      : `Expires ${batch.expires}`}
                  </small>
                </span>
                <strong>
                  {state.stock[index]}
                  <small>UNITS</small>
                </strong>
              </button>
            ))}
          </div>
        )}
        <span className="stage-note">
          {mode === "3d" && supported
            ? "DRAG TO ROTATE · SELECT A CARTON"
            : "SAME INVENTORY · KEYBOARD ACCESSIBLE"}
        </span>
        {mode === "3d" && supported && (
          <button
            className="reset-view"
            onClick={() => setView((v) => v + 1)}
            aria-label="Reset shelf camera"
          >
            <RotateCcw size={12} /> Reset view
          </button>
        )}
      </div>
      <div className="batch-selectors" aria-label="Select a batch">
        {batches.map((batch, index) => (
          <button
            key={batch.id}
            onClick={() => dispatch({ type: "select", index })}
            aria-pressed={state.selected === index}
          >
            <span className={batch.expired ? "expired-dot" : ""}>
              {batch.id}
            </span>
            {state.stock[index]} {state.stock[index] === 1 ? "unit" : "units"}
            <small>
              {batch.expired
                ? "Expired"
                : state.stock[index] === 0
                  ? "Empty"
                  : "Available"}
            </small>
          </button>
        ))}
      </div>
      <div className="inventory-controls">
        <div>
          <span className="eyebrow">SAMPLE INVENTORY</span>
          <p>Inventory, in working order.</p>
        </div>
        <button
          className="primary small"
          onClick={() => dispatch({ type: "sale" })}
        >
          Sell one unit <ArrowRight size={16} />
        </button>
      </div>
      <div className="batch-detail">
        <span>
          Batch {selected.id} · Received {selected.received}
        </span>
        <span className={selected.expired ? "warning" : ""}>
          {selected.expired ? "Expired" : "Expires"} {selected.expires} ·{" "}
          {state.stock[state.selected]} units
        </span>
      </div>
      <div className="receipt" role="status">
        <span key={state.sale}>{state.receipt}</span>
        <button
          aria-label="Reset inventory"
          onClick={() => dispatch({ type: "reset" })}
        >
          <RotateCcw size={14} />
        </button>
      </div>
      <div className="simulation-date">
        01 JUN 2026 / SAMPLE DATA{" "}
        <span>
          {state.stock[0] + state.stock[1]} SELLABLE · {state.sale} SOLD
        </span>
      </div>
    </div>
  );
}
