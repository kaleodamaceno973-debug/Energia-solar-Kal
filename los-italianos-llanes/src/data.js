// ============================================================
//  Carta de Los Italianos (Llanes) — VERSIÓN DE DEMOSTRACIÓN.
//  Los platos y precios son de ejemplo: sustitúyelos por la
//  carta real del restaurante. Para cambiar una foto, reemplaza
//  el archivo en /public/img (mismo nombre) o cambia `img`.
// ============================================================

export const LOJA = {
  nome: 'Los Italianos',
  sufixo: 'Pasta & Pizza',
  ciudad: 'Llanes, Asturias',
  telefone: '+34 695 06 30 50',
  tel: 'tel:+34695063050',
  endereco: 'Plaza de la Constitución, 1 — 33500 Llanes, Asturias',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Los+Italianos+Pasta+%26+Pizza+Llanes',
};

const I = (f) => `/img/${f}.jpg`;

export const CATEGORIAS = [
  {
    id: 'combos',
    nome: 'Menús',
    itens: [
      { nome: 'Menú Due Amici', desc: '2 pizzas Margherita + 2 refrescos', preco: 23.9, de: 26, img: I('fatias'), tag: 'Para dos' },
      { nome: 'Menú Famiglia', desc: '2 pizzas clásicas + 1 lasaña boloñesa + 1 tiramisú para compartir', preco: 39.9, de: 43.9, img: I('lasagna'), tag: 'Familia' },
      { nome: 'Menú Carbonara', desc: 'Spaghetti alla carbonara + pizza Carbonara, la pareja de la casa', preco: 23.9, de: 26.4, img: I('carbonara') },
      { nome: 'Menú Pranzo', desc: '1 plato de pasta + 1 refresco + 1 tiramisú', preco: 18.9, de: 21.3, img: I('pasta') },
    ],
  },
  {
    id: 'pizzas',
    nome: 'Pizzas',
    itens: [
      { nome: 'Margherita', desc: 'Tomate, mozzarella fior di latte, albahaca fresca y aceite de oliva virgen extra', preco: 10.5, img: I('margherita') },
      { nome: 'Marinara', desc: 'Tomate, ajo, orégano, albahaca y aceite de oliva virgen extra', preco: 9, img: I('marinara'), tag: 'Vegana' },
      { nome: 'Bufalina', desc: 'Tomate, mozzarella di bufala, rúcula y lascas de parmesano', preco: 13.5, img: I('bufala') },
      { nome: 'Bresaola', desc: 'Mozzarella, bresaola, rúcula, parmesano y un hilo de aceite', preco: 14.5, img: I('prosciutto'), tag: 'De la casa' },
      { nome: 'Prosciutto e Rucola', desc: 'Tomate, mozzarella, prosciutto di Parma, rúcula y parmesano', preco: 13.9, img: I('prosciutto') },
      { nome: 'Diavola', desc: 'Tomate, mozzarella y salami picante', preco: 12.5, img: I('diavola'), tag: 'Picante' },
      { nome: 'Quattro Formaggi', desc: 'Mozzarella, gorgonzola, provolone y parmesano', preco: 13, img: I('formaggi') },
      { nome: 'Funghi', desc: 'Tomate, mozzarella, champiñones salteados con ajo y perejil', preco: 11.5, img: I('funghi') },
      { nome: 'Capricciosa', desc: 'Tomate, mozzarella, jamón cocido, champiñones, alcachofas y aceitunas', preco: 12.9, img: I('portughesi') },
      { nome: 'Carbonara', desc: 'Mozzarella, guanciale, yema de huevo, pecorino y pimienta negra', preco: 13.5, img: I('carbonara') },
      { nome: 'Amatriciana', desc: 'Tomate, mozzarella, guanciale, pecorino y un toque de guindilla', preco: 12.9, img: I('amatriciana') },
      { nome: 'Pepperoni', desc: 'Tomate, mozzarella y pepperoni', preco: 12, img: I('pepperoni') },
      { nome: 'Vegetariana', desc: 'Tomate, mozzarella, pimientos, cebolla morada, calabacín y aceitunas', preco: 12, img: I('lombo') },
      { nome: 'Burrata', desc: 'Tomate, burrata entera, prosciutto di Parma, rúcula y pesto', preco: 15.9, img: I('prosciutto'), tag: 'Especial' },
    ],
  },
  {
    id: 'pasta',
    nome: 'Pasta',
    itens: [
      { nome: 'Spaghetti alla Carbonara', desc: 'La receta romana: guanciale, yema de huevo, pecorino y pimienta. Sin nata.', preco: 12.9, img: I('pasta'), tag: 'La favorita' },
      { nome: 'Tagliatelle al Ragù', desc: 'Ragù de ternera de cocción lenta y parmesano', preco: 12.5, img: I('pasta') },
      { nome: 'Penne all’Arrabbiata', desc: 'Tomate, ajo, guindilla y perejil', preco: 10.9, img: I('gnocchi'), tag: 'Picante' },
      { nome: 'Gnocchi alla Sorrentina', desc: 'Ñoquis de patata gratinados con tomate, mozzarella y albahaca', preco: 12.5, img: I('gnocchi') },
      { nome: 'Lasaña Boloñesa', desc: 'Capas de pasta, ragù, bechamel y parmesano gratinado', preco: 13.5, img: I('lasagna') },
    ],
  },
  {
    id: 'entrantes',
    nome: 'Entrantes',
    itens: [
      { nome: 'Bruschetta Clásica', desc: 'Pan tostado, tomate, ajo, albahaca y aceite de oliva', preco: 6.5, img: I('bruschetta') },
      { nome: 'Focaccia al Romero', desc: 'Masa de pizza al horno con romero, sal en escamas y aceite', preco: 5.5, img: I('tabua') },
      { nome: 'Burrata con Tomate', desc: 'Burrata cremosa, tomate, rúcula y pesto de albahaca', preco: 11.9, img: I('bufala') },
      { nome: 'Provolone al Horno', desc: 'Provolone fundido con orégano y tomate, para mojar', preco: 8.5, img: I('calzone') },
    ],
  },
  {
    id: 'calzone',
    nome: 'Calzone',
    itens: [
      { nome: 'Calzone Clásico', desc: 'Relleno de tomate, mozzarella, jamón cocido y champiñones', preco: 12.5, img: I('calzone') },
      { nome: 'Calzone Diavolo', desc: 'Relleno de tomate, mozzarella, salami picante y ricotta', preco: 13.5, img: I('calzone'), tag: 'Picante' },
    ],
  },
  {
    id: 'risotto',
    nome: 'Risotto',
    itens: [
      { nome: 'Risotto ai Funghi', desc: 'Arroz carnaroli cremoso con setas y parmesano', preco: 13.9, img: I('risotto') },
      { nome: 'Risotto ai Gamberi', desc: 'Arroz carnaroli con gambas salteadas en mantequilla', preco: 15.5, img: I('risotto') },
    ],
  },
  {
    id: 'postres',
    nome: 'Postres',
    itens: [
      { nome: 'Tiramisú', desc: 'Mascarpone, bizcocho de soletilla, café y cacao', preco: 5.9, img: I('tiramisu') },
      { nome: 'Panna Cotta', desc: 'Con coulis de frutos rojos', preco: 5 },
      { nome: 'Pizza de Nutella', desc: 'Masa de pizza, Nutella y avellanas tostadas', preco: 8.5, img: I('tabua') },
    ],
  },
  {
    id: 'bebidas',
    nome: 'Bebidas',
    itens: [
      { nome: 'Agua mineral', desc: '50 cl', preco: 2 },
      { nome: 'Refresco', desc: 'Coca-Cola, Fanta o Aquarius', preco: 2.5 },
      { nome: 'Cerveza italiana', desc: 'Peroni o Moretti, 33 cl', preco: 3.5 },
      { nome: 'Copa de vino tinto', desc: 'Selección italiana', preco: 3.5 },
      { nome: 'Sidra asturiana', desc: 'Botella', preco: 4 },
    ],
  },
];

export const MAIS_PEDIDOS = ['Spaghetti alla Carbonara', 'Margherita', 'Bresaola', 'Prosciutto e Rucola', 'Diavola', 'Tiramisú'];

export const eur = (v) => v.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });
