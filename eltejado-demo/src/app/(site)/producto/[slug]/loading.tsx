export default function Loading() {
  return (
    <div className="container-x pt-8 pb-16" aria-busy="true" aria-label="Cargando producto">
      <div className="mb-6 h-4 w-60 animate-pulse rounded bg-dia" />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-square animate-pulse rounded-[1.75rem] bg-dia" />
        <div className="space-y-4">
          <div className="h-7 w-28 animate-pulse rounded-full bg-dia" />
          <div className="h-12 animate-pulse rounded-xl bg-dia" />
          <div className="h-12 w-3/4 animate-pulse rounded-xl bg-dia" />
          <div className="h-52 animate-pulse rounded-[1.5rem] bg-dia" />
        </div>
      </div>
    </div>
  );
}
