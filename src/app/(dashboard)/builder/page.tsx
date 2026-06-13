import { Suspense } from "react";
import BuilderClient from "./BuilderClient";

export default function BuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full h-[calc(100vh-56px)] bg-gray-100 animate-pulse" />
      }
    >
      <BuilderClient />
    </Suspense>
  );
}
