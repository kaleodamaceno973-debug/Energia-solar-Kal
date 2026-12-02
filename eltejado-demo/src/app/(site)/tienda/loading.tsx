export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Cargando productos">
      <div className="h-56 bg-noche sm:h-64" />
      <div className="container-x py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12">
          <div className="hidden space-y-3 lg:block">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="h-9 animate-pulse rounded-xl bg-dia" />
            ))}
          </div>
          <div>
            <div className="h-12 animate-pulse rounded-2xl bg-dia" />
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="aspect-[3/4.4] animate-pulse rounded-[1.5rem] bg-dia" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
