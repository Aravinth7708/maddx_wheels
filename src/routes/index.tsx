import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { CARS } from "@/lib/cars";

const Garage = lazy(() => import("@/components/Garage"));

const IG = "https://www.instagram.com/maddx_wheels_chennai";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Maddx Wheels — Hot Wheels, Die-cast & RC Cars, Chennai" },
      { name: "description", content: "Step into the Maddx Wheels garage: collectible Hot Wheels, premium die-cast and RC cars from Chennai." },
      { property: "og:title", content: "Maddx Wheels — Collector's Garage" },
      { property: "og:description", content: "Collectible Hot Wheels, premium die-cast and RC cars from Chennai." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [sel, setSel] = useState<number | null>(null);
  const car = sel === null ? null : CARS[sel];
  const step = (d: number) => setSel((s) => ((s ?? (d > 0 ? -1 : 0)) + d + CARS.length) % CARS.length);

  return (
    <main className="bg-background text-foreground">
      <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden">
        <ClientOnly fallback={<div className="absolute inset-0 grid place-items-center text-muted-foreground">Opening the garage…</div>}>
          <Suspense fallback={<div className="absolute inset-0 grid place-items-center text-muted-foreground">Opening the garage…</div>}>
            <Garage selected={sel} onSelect={setSel} />
          </Suspense>
        </ClientOnly>

        <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-6">
          <a href="#" className="pointer-events-auto font-display text-2xl tracking-wide sm:text-3xl">
            MADDX<span className="text-primary">WHEELS</span>
          </a>
          <nav className="pointer-events-auto flex items-center gap-4 text-sm font-medium">
            <a href="#collection" className="hidden hover:text-primary sm:inline">Collection</a>
            <a href="#about" className="hidden hover:text-primary sm:inline">About</a>
            <a href={IG} target="_blank" rel="noreferrer" className="rounded-full bg-primary px-4 py-2 text-primary-foreground hover:opacity-90">Order on Instagram</a>
          </nav>
        </header>

        {!car && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 pb-24 sm:p-10 sm:pb-28">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Chennai · Die-cast & RC</p>
            <h1 className="mt-2 max-w-3xl font-display text-5xl leading-[0.95] sm:text-7xl lg:text-8xl">
              Pick a bay.<br />Open the garage.
            </h1>
            <p className="mt-3 max-w-md text-sm text-muted-foreground sm:text-base">Tap any shutter and watch the car roll out — every model in the collection, ready to ship.</p>
          </div>
        )}

        {car && (
          <aside className="absolute inset-x-3 bottom-20 max-h-[42svh] overflow-y-auto rounded-2xl border border-border bg-card/85 p-5 backdrop-blur-md sm:inset-x-auto sm:left-6 sm:top-24 sm:bottom-auto sm:w-[380px] sm:max-h-none lg:left-10">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Bay {String((sel ?? 0) + 1).padStart(2, "0")} · {car.type}</p>
                <h2 className="mt-1 font-display text-3xl leading-none sm:text-4xl">{car.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{car.series}</p>
              </div>
              <button onClick={() => setSel(null)} aria-label="Close garage" className="shrink-0 rounded-full border border-border px-3 py-1 text-sm hover:bg-secondary">✕</button>
            </div>
            <p className="mt-3 hidden text-sm leading-relaxed sm:block">{car.blurb}</p>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["Scale", car.scale], ["Year", car.year], ["Status", car.stock]].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-secondary p-2">
                  <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</dt>
                  <dd className="text-sm font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-3 hidden divide-y sm:block divide-border text-sm">
              {car.specs.map(([k, v]) => (
                <li key={k} className="flex justify-between py-2"><span className="text-muted-foreground">{k}</span><span>{v}</span></li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="font-display text-3xl text-primary">{car.price}</span>
              <a href={IG} target="_blank" rel="noreferrer" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">DM to buy</a>
            </div>
          </aside>
        )}

        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3 sm:bottom-6">
          <button onClick={() => step(-1)} aria-label="Previous car" className="h-11 w-11 rounded-full border border-border bg-card/80 backdrop-blur hover:border-primary">←</button>
          <div className="flex gap-1.5">
            {CARS.map((c, i) => (
              <button key={c.id} onClick={() => setSel(i)} aria-label={`Open ${c.name}`} className={`h-2.5 rounded-full transition-all ${sel === i ? "w-8 bg-primary" : "w-2.5 bg-muted-foreground/50"}`} />
            ))}
          </div>
          <button onClick={() => step(1)} aria-label="Next car" className="h-11 w-11 rounded-full border border-border bg-card/80 backdrop-blur hover:border-primary">→</button>
        </div>
      </section>

      <section id="collection" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">The collection</p>
        <h2 className="mt-2 font-display text-4xl sm:text-6xl">In the garage now</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CARS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => { setSel(i); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className="group rounded-2xl border border-border bg-card p-5 text-left transition hover:-translate-y-1 hover:border-primary"
            >
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
                <span>Bay {String(i + 1).padStart(2, "0")}</span>
                <span className="rounded-full bg-secondary px-2 py-0.5">{c.type} · {c.scale}</span>
              </div>
              <h3 className="mt-6 font-display text-3xl">{c.name}</h3>
              <p className="text-sm text-muted-foreground">{c.series}</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="font-display text-2xl text-primary">{c.price}</span>
                <span className="text-sm group-hover:text-primary">View in 3D →</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section id="about" className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">About</p>
            <h2 className="mt-2 font-display text-4xl sm:text-6xl">Built by a collector, for collectors.</h2>
          </div>
          <div className="space-y-4 text-muted-foreground">
            <p>Maddx Wheels is a Chennai garage for Hot Wheels hunters, die-cast fans and RC drivers. Mainlines, premiums, Treasure Hunts and RC rigs — sourced carefully and packed safely.</p>
            <ul className="grid grid-cols-3 gap-3 text-center">
              {[["Genuine", "Original stock"], ["Safe", "Box-protected"], ["India", "Shipping"]].map(([a, b]) => (
                <li key={a} className="rounded-xl border border-border p-3"><div className="font-display text-xl text-foreground">{a}</div><div className="text-xs">{b}</div></li>
              ))}
            </ul>
            <a href={IG} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90">Follow @maddx_wheels_chennai</a>
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-5 py-8 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Maddx Wheels · Chennai</footer>
    </main>
  );
}
