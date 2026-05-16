export const metadata = { title: "Leads" };

export default function LeadsPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink-700 px-6 py-4">
        <h1 className="text-xl font-semibold tracking-tight">Leads</h1>
        <p className="text-sm text-ink-200">
          Todos los negocios scrapeados, filtrables por estado.
        </p>
      </div>
      <div className="flex flex-1 items-center justify-center text-sm text-ink-300">
        Lista de leads (próximamente).
      </div>
    </div>
  );
}
