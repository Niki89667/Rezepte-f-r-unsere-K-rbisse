"use client";

export default function PrintButton() {
  return (
    <button className="btn btn-dark noprint" onClick={() => window.print()}>
      Drucken oder als PDF speichern
    </button>
  );
}
