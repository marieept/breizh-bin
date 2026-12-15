import { Suspense } from "react";
import FicheSortie from "./FicheSortie";

export default function Page() {
  return (
    <Suspense fallback={<p style={{ padding: 16 }}>Chargement…</p>}>
      <FicheSortie />
    </Suspense>
  );
}