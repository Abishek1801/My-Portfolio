"use client";

import dynamic from "next/dynamic";

// The 3D code is large and needs a browser, so it loads only on this page and never on the server.
export const WorldLoader = dynamic(() => import("./world-scene"), {
  ssr: false,
  loading: () => (
    <p className="grid h-full place-items-center text-lg font-semibold text-sky-900">
      Loading my world…
    </p>
  ),
});
