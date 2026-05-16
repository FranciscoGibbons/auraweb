import type { Lead } from "@/lib/db/schema";
import type { SiteData } from "@/lib/gemini/copy";

type Props = {
  data: SiteData;
  lead: Lead;
  heroImage: string;
  gallery: string[];
};

export function BoldEditorial({ data, lead, heroImage, gallery }: Props) {
  const phoneDigits = lead.phone?.replace(/[^0-9]/g, "") ?? "";
  const wa = phoneDigits ? `https://wa.me/${phoneDigits}` : undefined;
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[--color-bg] text-[--color-fg]">
      {/* ─── Nav ─────────────────────────────────────── */}
      <header className="fixed inset-x-0 top-0 z-40 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-[--color-accent]" />
            <span className="text-sm font-medium tracking-wide">
              {data.business.name}
            </span>
          </div>
          <nav className="hidden items-center gap-7 text-sm text-[--color-fg-dim] md:flex">
            <a href="#servicios" className="hover:text-[--color-fg]">Servicios</a>
            <a href="#nosotros" className="hover:text-[--color-fg]">Nosotros</a>
            <a href="#contacto" className="hover:text-[--color-fg]">Contacto</a>
          </nav>
          {wa ? (
            <a
              href={wa}
              className="rounded-full bg-[--color-accent] px-4 py-2 text-xs font-semibold text-[--color-bg] hover:opacity-90"
            >
              WhatsApp
            </a>
          ) : null}
        </div>
      </header>

      {/* ─── Hero ─────────────────────────────────────── */}
      <section className="relative min-h-[88vh] overflow-hidden">
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 size-full object-cover opacity-50"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,11,13,0.55) 0%, rgba(11,11,13,0.4) 40%, rgba(11,11,13,0.95) 100%)",
          }}
        />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-6 pb-16 pt-32">
          <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[--color-fg]/15 bg-[--color-bg]/40 px-3 py-1 text-xs text-[--color-fg-dim] backdrop-blur">
            <span className="size-1.5 rounded-full bg-[--color-accent]" />
            {data.hero.eyebrow}
          </div>
          <h1 className="font-display text-balance text-5xl font-medium leading-[1.05] tracking-tight md:text-7xl lg:text-8xl">
            {data.hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-base text-[--color-fg-dim] md:text-lg">
            {data.hero.subtitle}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href="#contacto"
              className="rounded-full bg-[--color-accent] px-6 py-3 text-sm font-semibold text-[--color-bg] transition-transform hover:scale-[1.02]"
            >
              {data.hero.ctaText}
            </a>
            {wa ? (
              <a
                href={wa}
                className="rounded-full border border-[--color-fg]/20 px-6 py-3 text-sm hover:bg-[--color-fg]/5"
              >
                Escribir por WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* ─── Services ─────────────────────────────────── */}
      <section id="servicios" className="border-t border-[--color-border-soft]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mb-14 max-w-2xl">
            <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[--color-accent]">
              · Servicios
            </div>
            <h2 className="font-display text-4xl md:text-5xl">
              Lo que hacemos por vos.
            </h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-[--color-border-soft] md:grid-cols-2 lg:grid-cols-3">
            {data.services.map((s, i) => (
              <div
                key={i}
                className="group flex flex-col bg-[--color-bg] p-8 transition-colors hover:bg-[#111114]"
              >
                <div className="mb-6 flex size-10 items-center justify-center rounded-full border border-[--color-fg]/15 font-mono text-xs text-[--color-fg-dim]">
                  0{i + 1}
                </div>
                <h3 className="font-display text-2xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[--color-fg-dim]">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── About + gallery ─────────────────────────── */}
      <section id="nosotros" className="border-t border-[--color-border-soft]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[--color-accent]">
                · Nosotros
              </div>
              <h2 className="font-display text-4xl leading-[1.1] md:text-5xl">
                {data.about.heading}
              </h2>
            </div>
            <div className="space-y-5 text-base leading-relaxed text-[--color-fg-dim] md:col-span-7">
              {data.about.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-3 md:grid-cols-3">
            {gallery.map((src, i) => (
              <div
                key={src}
                className={`relative overflow-hidden rounded-xl ${
                  i === 0 ? "md:col-span-2 md:row-span-2 aspect-[16/10]" : "aspect-square"
                }`}
              >
                <img
                  src={src}
                  alt=""
                  className="size-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why us ──────────────────────────────────── */}
      <section className="border-t border-[--color-border-soft]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mb-14 max-w-2xl">
            <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[--color-accent]">
              · Por qué nosotros
            </div>
            <h2 className="font-display text-4xl md:text-5xl">
              Lo que nos hace diferentes.
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {data.whyUs.map((w, i) => (
              <div key={i} className="border-t border-[--color-fg]/10 pt-6">
                <div className="mb-3 font-mono text-xs text-[--color-fg-dim]">
                  · 0{i + 1}
                </div>
                <h3 className="font-display text-xl">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[--color-fg-dim]">
                  {w.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Contact ─────────────────────────────────── */}
      <section
        id="contacto"
        className="border-t border-[--color-border-soft] bg-[#0f0f12]"
      >
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[--color-accent]">
                · Contacto
              </div>
              <h2 className="font-display text-5xl leading-[1.05] md:text-6xl">
                {data.contact.heading}
              </h2>
              <p className="mt-5 max-w-md text-base text-[--color-fg-dim]">
                {data.contact.subtitle}
              </p>
            </div>
            <div className="space-y-4 self-end text-sm">
              {lead.phone && (
                <a
                  href={`tel:${lead.phone}`}
                  className="flex items-center justify-between rounded-2xl border border-[--color-fg]/10 bg-[--color-bg] p-5 transition-colors hover:border-[--color-fg]/30"
                >
                  <div>
                    <div className="text-[--color-fg-dim]">Teléfono</div>
                    <div className="mt-0.5 font-mono">{lead.phone}</div>
                  </div>
                  <span aria-hidden>→</span>
                </a>
              )}
              {wa && (
                <a
                  href={wa}
                  className="flex items-center justify-between rounded-2xl bg-[--color-accent] p-5 text-[--color-bg] transition-transform hover:scale-[1.01]"
                >
                  <div>
                    <div className="opacity-70">WhatsApp</div>
                    <div className="mt-0.5 font-semibold">Mandanos un mensaje</div>
                  </div>
                  <span aria-hidden>→</span>
                </a>
              )}
              {lead.address && (
                <div className="rounded-2xl border border-[--color-fg]/10 p-5">
                  <div className="text-[--color-fg-dim]">Dirección</div>
                  <div className="mt-0.5">{lead.address}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────── */}
      <footer className="border-t border-[--color-border-soft] px-6 py-8 text-xs text-[--color-fg-dim]">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span>
            © {year} {data.business.name}
          </span>
          <span className="font-mono">
            Hecho con <span className="text-[--color-accent]">Aura</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
