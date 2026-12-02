// Constantes del catálogo compartidas entre servidor y cliente.
export const SORTS = {
  relevancia: "Destacados",
  "precio-asc": "Precio: de menor a mayor",
  "precio-desc": "Precio: de mayor a menor",
  nombre: "Nombre A-Z",
} as const;
export type SortKey = keyof typeof SORTS;
