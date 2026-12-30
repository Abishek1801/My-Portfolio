import type { Metadata } from "next";
import { WorldLoader } from "@/components/world/world-loader";

export const metadata: Metadata = {
  title: "My World | Abishek",
  // Work in progress: keep it out of search results until it replaces the home page.
  robots: { index: false },
};

export default function WorldPage() {
  return (
    // z-30 keeps the scene above the terminal theme's dark overlays (z-10 and z-20 in globals.css).
    <section className="fixed inset-0 z-30 bg-linear-to-b from-sky-400 via-sky-200 to-amber-100">
      <h1 className="sr-only">Abishek&apos;s world</h1>
      <WorldLoader />
    </section>
  );
}
