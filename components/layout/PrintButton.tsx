"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      className="btn btn-ghost h-9 px-3 text-xs"
      onClick={() => window.print()}
    >
      Print / napkin
    </button>
  );
}
