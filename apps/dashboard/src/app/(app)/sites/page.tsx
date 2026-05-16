export const metadata = { title: "Sitios" };

export default function SitesPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-ink-700 px-6 py-4">
        <h1 className="text-xl font-semibold tracking-tight">Sitios generados</h1>
        <p className="text-sm text-ink-200">
          Cada lead que convertiste tiene un sitio premium listo para mostrar.
        </p>
      </div>
      <div className="flex flex-1 items-center justify-center text-sm text-ink-300">
        Aún no generaste ningún sitio.
      </div>
    </div>
  );
}
