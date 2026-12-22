export function Segera({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div className="glass p-6 text-center">
      <p className="text-4xl" aria-hidden>
        🚧
      </p>
      <h1 className="mt-2 text-xl font-extrabold text-kelor-900">{judul}</h1>
      <p className="mt-1 text-sm text-neutral-600">{isi}</p>
    </div>
  );
}
