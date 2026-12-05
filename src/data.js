// ============================================================
//  Dados do cardápio — fonte: cardápio atual no Anota AI.
//  Para trocar uma foto, substitua o arquivo em /public/img
//  (mesmo nome) ou altere o campo `img` aqui.
// ============================================================

export const LOJA = {
  nome: 'A Napoletana',
  sufixo: 'Pizzeria',
  pedidoUrl: 'https://pedido.anota.ai/loja/a-napoletana-pizzeria?f=msa',
  horario: 'Abertura às 18h',
  whatsapp: 'https://wa.me/553530643874?text=Ol%C3%A1!%20Vim%20pelo%20site%20e%20gostaria%20de%20fazer%20uma%20reserva.',
  telefone: '(35) 3064-3874',
  endereco: 'Av. João Pinheiro, 819 — Poços de Caldas, MG',
  mapa: 'https://www.google.com/maps/search/?api=1&query=A+Napoletana+Pizzeria+Avenida+Jo%C3%A3o+Pinheiro+819+Po%C3%A7os+de+Caldas',
};

const I = (f) => `/img/${f}.jpg`;

export const CATEGORIAS = [
  {
    id: 'combos',
    nome: 'Combos',
    itens: [
      { nome: 'Combo Due Amici', desc: '1 Pizza Mozzarella 30cm + 1 Pizza Calábria 30cm + 1 Guaraná Antártica 1L', preco: 136.9, de: 149.9, img: I('fatias'), tag: 'Para dois' },
      { nome: 'Combo Famiglia Italiana', desc: '1 Pizza Margherita + 1 Calzone Napoletano Mozzarella + Guaraná Antártica 1,5L', preco: 119.9, de: 129.9, img: I('calzone'), tag: 'Família' },
      { nome: 'Combo Perfetto', desc: '1 Pizza Mozzarella 30cm + 1 Guaraná Antártica 1L', preco: 67.9, de: 69.9, img: I('margherita-real') },
      { nome: 'Combo Mia Pancetta', desc: '1 Pizza Pancetta 30cm + 1 Guaraná Antártica 1L', preco: 82.9, de: 99.9, img: I('carbonara') },
    ],
  },
  {
    id: 'pizzas',
    nome: 'Pizza Napoletana 30cm',
    itens: [
      { nome: 'Pizza Napoletana 2 sabores', desc: 'Massa de fermentação lenta feita com farinha 00. Escolha dois sabores.', preco: null, img: I('fatias'), tag: 'Monte a sua' },
      { nome: 'Mozzarella', desc: 'Pizza de 30cm. Molho pomodori, mozzarella e manjericão', preco: 63.9, img: I('margherita-real') },
      { nome: 'Amatriciana', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão e guanciale (bacon de papada)', preco: 89.9, img: I('amatriciana'), tag: 'Premiada' },
      { nome: 'Margherita', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, tomate coquetel e manjericão', preco: 70.9, img: I('margherita-real') },
      { nome: 'Marinara', desc: 'Pizza de 30cm. Molho pomodori, alho frito e manjericão', preco: 59.9, img: I('marinara'), tag: 'Vegana' },
      { nome: 'Zucchine', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, abobrinha e alho frito', preco: 79.9, img: I('bufala') },
      { nome: 'Calabresa Paulista', desc: 'Pizza de 30cm. Molho pomodori, calabresa, cebola roxa e pimenta calabresa', preco: 79.9, img: I('pepperoni') },
      { nome: 'Calábria', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, calabresa, cebola roxa e pimenta calabresa', preco: 81.9, img: I('pepperoni') },
      { nome: 'Dí Bufala', desc: 'Pizza de 30cm. Molho pomodori, mozzarella di búfala, parmesão e manjericão', preco: 87.9, img: I('bufala') },
      { nome: 'Prosciutto e Rúcula', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, rúcula, presunto di Parma e lascas de parmesão', preco: 89.9, img: I('prosciutto') },
      { nome: 'Quattro Formaggi', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, provolone e gorgonzola', preco: 87.9, img: I('formaggi') },
      { nome: 'Al Funghi', desc: 'Pizza de 30cm. Mozzarella, parmesão, cogumelo portobello no alho e salsinha', preco: 79.9, img: I('funghi') },
      { nome: 'Diavola', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, pepperoni e azeitona preta', preco: 87.9, img: I('diavola'), tag: 'Picante' },
      { nome: 'Caprese', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, mozzarella di búfala e tomate', preco: 88.9, img: I('bufala') },
      { nome: 'Burrata', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, rúcula, presunto Parma, parmesão e burrata', preco: 119.9, img: I('prosciutto'), tag: 'Assinatura' },
      { nome: 'Gorgonzola com Pêra', desc: 'Pizza de 30cm. Mozzarella, parmesão, queijo gorgonzola e pera em lâminas', preco: 79.9, img: I('formaggi') },
      { nome: 'Il Portughesi', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, presunto, ovo, cebola e azeitona', preco: 79.9, img: I('portughesi') },
      { nome: 'Frango com Catupiry “A Original”', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, frango desfiado e Catupiry', preco: 79.9, img: I('frango') },
      { nome: 'Al Gamberi', desc: 'Pizza de 30cm. Mozzarella, parmesão, camarão, tomate coquetel e salsinha', preco: 98.9, img: I('fatias') },
      { nome: 'Scarola com Bacon', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão, scarola refogada com alho e bacon', preco: 79.9, img: I('lombo') },
      { nome: 'Carbonara', desc: 'Pizza de 30cm. Mozzarella, parmesão e molho carbonara', preco: 88.9, img: I('carbonara') },
      { nome: 'Lombo in Crema', desc: 'Pizza de 30cm. Molho pomodori, mozzarella, parmesão e lombo canadense fatiado', preco: 79.9, img: I('lombo') },
    ],
  },
  {
    id: 'entradas',
    nome: 'Entradas',
    itens: [
      { nome: 'Corniccione de Parmesão com Alecrim', desc: 'Massa de fermentação lenta bem fininha com azeite extra virgem, parmesão e alecrim', preco: 34.9, img: I('tabua') },
      { nome: 'Burrata ao Forno', desc: 'Burrata assada com uma massa fina, tomates coquetel, rúcula e molho pesto', preco: 69.9, img: I('bufala') },
      { nome: 'Camembert Vesuvio', desc: 'Queijo Camembert envolto na massa de pizza e assado com geleia de abacaxi', preco: 64.9, img: I('calzone') },
      { nome: 'Brusquetta Prosciutto', desc: 'Pão de fermentação lenta, queijo parmesão, presunto de Parma e tomate', preco: 42.9, img: I('bruschetta') },
    ],
  },
  {
    id: 'calzone',
    nome: 'Calzone Napoletano',
    itens: [
      { nome: 'Calzone Margherita', desc: 'Massa de fermentação lenta, molho pomodori, mozzarella, parmesão e tomate', preco: 59.9, img: I('calzone') },
      { nome: 'Calzone Mozzarella', desc: 'Massa de fermentação lenta, molho pomodori e mozzarella', preco: 55.9, img: I('calzone') },
      { nome: 'Calzone de Burrata', desc: 'Massa de fermentação lenta recheada com mozzarella, parmesão, molho de tomate e burrata', preco: 89.9, img: I('calzone') },
      { nome: 'Calzone Amatriciana', desc: 'Massa de fermentação lenta, molho pomodori, mozzarella e guanciale (bacon de papada)', preco: 69.9, img: I('calzone') },
      { nome: 'Calzone Calábria', desc: 'Massa de fermentação lenta recheada no estilo da pizza Calábria', preco: 66.9, img: I('calzone') },
    ],
  },
  {
    id: 'risotto',
    nome: 'Risotto',
    itens: [
      { nome: 'Risotto al Gamberi', desc: 'Risoto cremoso com camarões selados na manteiga', preco: 75.9, img: I('risotto') },
      { nome: 'Risotto al Gorgonzola com Pêra', desc: 'Risoto cremoso, queijo gorgonzola e peras', preco: 69.9, img: I('risotto') },
      { nome: 'Risotto All’Amatriciana', desc: 'Risoto cremoso, tomate, pecorino, parmesão e bacon de papada', preco: 71.9, img: I('risotto') },
    ],
  },
  {
    id: 'doces',
    nome: 'Pizza Doce 20cm',
    itens: [
      { nome: 'Buono Pistacchio', desc: 'Massa de fermentação lenta, creme de pistache e decorada com Nutella', preco: 59.9, img: I('tabua') },
      { nome: 'Buenissima', desc: 'Massa de fermentação lenta, Nutella e Kinder Bueno', preco: 59.9, img: I('tabua') },
      { nome: 'Nutella com Pistacchio', desc: 'Massa de fermentação lenta, Nutella e farofa de pistache', preco: 56.9, img: I('tabua') },
    ],
  },
  {
    id: 'pasta',
    nome: 'Pasta',
    itens: [
      { nome: 'Gnocchi alla Sorrentina (uma pessoa)', desc: 'Tradicional nhoque da região da Campânia, feito com batatas e farinha de trigo', preco: 45.9, img: I('gnocchi') },
      { nome: 'Gnocchi alla Sorrentina (duas pessoas)', desc: 'Nhoque de batatas asterix selado na manteiga e coberto por molho de tomate pellati, mozzarella e parmesão', preco: 8.99, img: I('gnocchi') },
      { nome: 'Lasagna Bolognese Individual', desc: 'Lasanha tradicional italiana, feita com massa fresca e o legítimo molho à bolonhesa', preco: 49.9, img: I('lasagna') },
      { nome: 'Lasagna Bolognese (duas pessoas)', desc: 'Lasanha tradicional italiana, feita com massa fresca e o legítimo molho à bolonhesa', preco: 96.9, img: I('lasagna') },
    ],
  },
  {
    id: 'parmegiana',
    nome: 'Parmegiana',
    itens: [
      { nome: 'Parmegiana Bovina', desc: 'Contra filé à parmegiana com molho ao sugo. Acompanha arroz branco', preco: 48.9, img: I('parmegiana') },
      { nome: 'Parmegiana de Frango', desc: 'Filé de frango à parmegiana com molho ao sugo', preco: 48.9, img: I('parmegiana') },
    ],
  },
  {
    id: 'adicionais',
    nome: 'Adicionais',
    itens: [
      { nome: 'Parmesão', desc: '50g de parmesão 6 meses de maturação, ralado', preco: 9.9 },
      { nome: 'Batata Chips (50g)', desc: '50g de batata chips crocante da casa', preco: 9.9 },
      { nome: 'Arroz', desc: '250g de arroz branco', preco: 9.9 },
    ],
  },
  {
    id: 'dolce',
    nome: 'Dolce',
    itens: [
      { nome: 'Tiramisù', desc: 'Sobremesa tradicional da Itália, preparada com queijo mascarpone, biscoito e cacau', preco: 26.9, img: I('tiramisu') },
    ],
  },
  {
    id: 'bebidas',
    nome: 'Bebidas',
    itens: [
      { nome: 'Guaraná Antártica 1,5L', desc: '', preco: 12 },
      { nome: 'Coca-Cola 2L', desc: '', preco: 14 },
      { nome: 'Coca-Cola Zero 2L', desc: '', preco: 14 },
      { nome: 'Água sem gás', desc: '', preco: 8 },
      { nome: 'Água com gás 500ml', desc: '', preco: 8 },
      { nome: 'Coca-Cola Lata', desc: '', preco: 8.9 },
    ],
  },
];

export const MAIS_PEDIDOS = ['Pizza Napoletana 2 sabores', 'Amatriciana', 'Lombo in Crema', 'Zucchine', 'Buenissima', 'Diavola'];

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
