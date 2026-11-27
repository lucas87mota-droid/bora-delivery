// Cliente da API https://apifakedelivery.vercel.app com fallback local.
// Mesmo comportamento da versão vanilla: tenta a API real primeiro;
// se ela retornar erro 500/timeout/CORS, usa dados de exemplo.

import type { User, Restaurant, Food } from './types'

const API_BASE = 'https://apifakedelivery.vercel.app'

export interface ApiResponse<T> {
  data: T
  fallback: boolean
}

async function fetchApi<T>(path: string): Promise<ApiResponse<T>> {
  const url = `${API_BASE}/${path}`
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      cache: 'no-store',
    })
    clearTimeout(timeout)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as T
    return { data, fallback: false }
  } catch (err) {
    clearTimeout(timeout)
    const fb = fallbackFor<T>(path)
    if (fb !== undefined) return { data: fb, fallback: true }
    throw err
  }
}

// ---------------- Fallback data (alinhado ao Figma bora.) ----------------
const FALLBACK_USERS: User[] = [
  {
    id: 1, name: 'Marina Costa', email: 'marina.costa@example.com',
    phone: '+55 11 98888-1111', address: 'Pinheiros, São Paulo', city: 'São Paulo, SP',
    avatar: 'https://i.pravatar.cc/200?img=5', role: 'Cliente',
    bio: 'Um bom burger, uma conversa longa e sempre espaço para a sobremesa.',
    tags: ['Hamburgueres', 'Comida brasileira'],
    stats: { favorites: 12, reviews: 8, since: '2024' },
    taste: 'Ama um burger', neighborhood: 'Pinheiros', favoriteCount: 5,
    recommendedRestaurantId: 1,
    review: { text: 'O Smash da Casa chegou quentinho. Virou meu favorito!', date: '12 out. de 2026', stars: 5 },
  },
  {
    id: 2, name: 'Rafael Lima', email: 'rafael.lima@example.com',
    phone: '+55 21 97777-2222', address: 'Vila Madalena, São Paulo', city: 'São Paulo, SP',
    avatar: 'https://i.pravatar.cc/200?img=12', role: 'Cliente',
    bio: 'Time de pizza desde sempre. Margherita sem erro, sempre.',
    tags: ['Pizzas', 'Italiana'],
    stats: { favorites: 18, reviews: 11, since: '2023' },
    taste: 'Time de pizza', neighborhood: 'Vila Madalena', favoriteCount: 8,
    recommendedRestaurantId: 2,
    review: { text: 'A Margherita do Forno Vivo é imbatível. Massa leve, ingredientes frescos.', date: '05 set. de 2026', stars: 5 },
  },
  {
    id: 3, name: 'Julia Santos', email: 'julia.santos@example.com',
    phone: '+55 31 96666-3333', address: 'Pinheiros, São Paulo', city: 'São Paulo, SP',
    avatar: 'https://i.pravatar.cc/200?img=32', role: 'Cliente',
    bio: 'Leve e gostoso: bowls, saladas e tudo que pinta verde.',
    tags: ['Saudável', 'Bowls'],
    stats: { favorites: 9, reviews: 5, since: '2024' },
    taste: 'Leve e gostoso', neighborhood: 'Pinheiros', favoriteCount: 3,
    recommendedRestaurantId: 3,
    review: { text: 'Bowl da Horta é completo e fresco. Almoço perfeito pro dia a dia.', date: '22 ago. de 2026', stars: 4 },
  },
  {
    id: 4, name: 'Pedro Alves', email: 'pedro.alves@example.com',
    phone: '+55 11 95555-4444', address: 'Perdizes, São Paulo', city: 'São Paulo, SP',
    avatar: 'https://i.pravatar.cc/200?img=15', role: 'Cliente',
    bio: 'Sempre com fome. Experimento tudo uma vez.',
    tags: ['Hamburgueres', 'Porções'],
    stats: { favorites: 21, reviews: 14, since: '2022' },
    taste: 'Sempre com fome', neighborhood: 'Perdizes', favoriteCount: 6,
    recommendedRestaurantId: 1,
    review: { text: 'Batata da Brasa é viciante. Parmesão + alecrim = casamento perfeito.', date: '30 jul. de 2026', stars: 5 },
  },
]

const FALLBACK_RESTAURANTS: Restaurant[] = [
  {
    id: 1, name: 'Brasa Burger', description: 'Smash na chapa, ingredientes de verdade.',
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80',
    cover: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200&q=80',
    category: 'Hamburgueres', cuisine: 'Hamburgueres artesanais',
    rating: 4.8, reviews: 232, deliveryTime: '25–35 min', deliveryFee: 0, freeDelivery: true,
    priceRange: '$$', address: 'R. dos Pinheiros, 540', hours: 'Aberto até 23h',
    isOpen: true, distance: '0,8 km', featured: true, badge: '🔥 Quentinho do bairro',
  },
  {
    id: 2, name: 'Forno Vivo', description: 'Pizzas em forno a lenha, massa fina e ingredientes frescos.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
    cover: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&q=80',
    category: 'Pizzas', cuisine: 'Italiana',
    rating: 4.8, reviews: 156, deliveryTime: '25–35 min', deliveryFee: 5.5, freeDelivery: false,
    priceRange: '$$', address: 'R. Harmonia, 120', hours: 'Aberto até 22h30',
    isOpen: true, distance: '1–2 km', featured: false,
  },
  {
    id: 3, name: 'Mesa Verde ', description: 'Comida leve e fresca, bowls e saladas autorais.',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
    cover: 'https://images.unsplash.com/photo-1490645935967-10d6b2015669?w=1200&q=80',
    category: 'Saudável', cuisine: 'Saudável',
    rating: 4.7, reviews: 98, deliveryTime: '30–40 min', deliveryFee: 0, freeDelivery: true,
    priceRange: '$$', address: 'R. Aspicuelta, 410', hours: 'Aberto até 21h',
    isOpen: true, distance: '2–3 km', featured: false,
  },
  {
    id: 4, name: 'Sushi Yuki', description: 'Comida japonesa fresca com peixes importados diariamente.',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80',
    cover: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=1200&q=80',
    category: 'Japonesa', cuisine: 'Japonesa',
    rating: 4.9, reviews: 187, deliveryTime: '40–55 min', deliveryFee: 7.9, freeDelivery: false,
    priceRange: '$$$', address: 'R. Oscar Freire, 500', hours: 'Aberto até 23h',
    isOpen: true, distance: '1,5 km', featured: false,
  },
  {
    id: 5, name: 'Taco Loco', description: 'Tacos mexicanos autênticos, burritos e nachos.',
    image: 'https://images.unsplash.com/photo-1633271306841-0e5cce5d794f?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    cover: 'https://images.unsplash.com/photo-1568106690101-fd6822e876f6?q=80&w=1633&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Mexicana', cuisine: 'Mexicana',
    rating: 4.6, reviews: 124, deliveryTime: '30–45 min', deliveryFee: 4.5, freeDelivery: false,
    priceRange: '$$', address: 'R. dos Pinheiros, 220', hours: 'Aberto até 22h',
    isOpen: true, distance: '0,5 km', featured: false,
  },
  {
    id: 6, name: 'Açaí da Vila', description: 'Açaí cremoso com complementos frescos e vitaminas.',
    image: 'https://images.unsplash.com/photo-1583238620415-1e363e11aedf?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    cover: 'https://images.unsplash.com/photo-1524904237821-786af6d620ca?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Sobremesas', cuisine: 'Sobremesas',
    rating: 4.7, reviews: 89, deliveryTime: '20–30 min', deliveryFee: 3.5, freeDelivery: false,
    priceRange: '$', address: 'R. Harmonia, 480', hours: 'Aberto até 21h30',
    isOpen: true, distance: '1 km', featured: false,
  },
]

const FALLBACK_FOODS: Food[] = [
  {
    id: 1, name: 'Smash da Casa',
    description: 'Dois smashs de 80 g, cheddar derretido, picles e molho da casa no pão brioche. Simples, suculento e feito na hora.',
    price: 32.9, image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80',
    category: 'Burgers', restaurantId: 1, restaurantName: 'Brasa Burger', restaurantTime: '25–35 min',
    available: true, rating: 4.9, isTop: true, serves: 1,
    addons: [{ id: 1, name: 'Cheddar extra', price: 4 }, { id: 2, name: 'Bacon crocante', price: 6 }],
  },
  {
    id: 2, name: 'Margherita',
    description: 'Pizza em forno a lenha com molho de tomate San Marzano, mozzarella de búfala e manjericão fresco.',
    price: 49.9, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
    category: 'Pizzas', restaurantId: 2, restaurantName: 'Forno Vivo', restaurantTime: '25–35 min',
    available: true, rating: 4.8, serves: 2,
    addons: [{ id: 3, name: 'Borda recheada', price: 8 }, { id: 4, name: 'Mozzarella extra', price: 5 }],
  },
  {
    id: 3, name: 'Bowl da Horta',
    description: 'Quinoa, folhas verdes, abacate, grão-de-bico, tomate confit e molho de iogurte com hortelã.',
    price: 34.9, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
    category: 'Bowls', restaurantId: 3, restaurantName: 'Verde Mesa', restaurantTime: '30–40 min',
    available: true, rating: 4.7, serves: 1,
    addons: [{ id: 5, name: 'Frango grelhado', price: 7 }, { id: 6, name: 'Abacate extra', price: 4 }],
  },
  {
    id: 4, name: 'Batata da Brasa',
    description: 'Crocante, com parmesão e alecrim. Acompanha maionese da casa.',
    price: 19.9, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80',
    category: 'Porções', restaurantId: 1, restaurantName: 'Brasa Burger', restaurantTime: '25–35 min',
    available: true, rating: 4.8, serves: 2,
    addons: [{ id: 7, name: 'Cheddar', price: 4 }, { id: 8, name: 'Bacon crocante', price: 6 }],
  },
  {
  id: 5,                                    // único, diferente dos outros
  name: 'Pizza Quatro Queijos',
  description: 'Muçarela, Provolone, Gorgonzola, Parmesão ralado e cebola.',
  price: 42.90,
  image: 'https://plus.unsplash.com/premium_photo-1733306588881-0411931d4fed?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  category: 'Pizzas',                       // tem que ser um dos filtros: Burgers, Pizzas, Bowls, Porções...
  restaurantId: 2,                          // ID do restaurante (1=Brasa Burger, 2=Forno Vivo, 3=Verde Mesa, etc.)
  restaurantName: 'Forno Vivo',
  restaurantTime: '25–35 min',
  available: true,
  rating: 4.7,
  isTop: false,                             // true = ganha badge "🔥 MAIS PEDIDO"
  serves: 2,                                // quantas pessoas serve
  addons: [                                  // adicionais opcionais (pode ser array vazio [])
    { id: 9, name: 'Borda recheada', price: 8 },
    { id: 10, name: 'Catupiry extra', price: 5 }
  ]
},
{
  id: 6,  // usa próximo ID livre
  name: 'Pizza Calabresa',
  description: 'Molho de tomate, mozzarella, calabresa e cebola.',
  price: 44.90,
  image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  category: 'Pizzas',
  restaurantId: 2,
  restaurantName: 'Forno Vivo',
  restaurantTime: '25–35 min',
  available: true,
  rating: 4.7,
  serves: 2,
  addons: [
    { id: 9, name: 'Borda recheada', price: 8 },
  ]
},
{
  id: 7,  // usa próximo ID livre
  name: 'Pizza Frango com Catupiry',
  description: 'Peito de frango cozido e desfiado, catupiry original, molho de tomate, milho, azeitonas e mussarela.',
  price: 44.90,
  image: 'https://images.unsplash.com/photo-1604917869287-3ae73c77e227?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  category: 'Pizzas',
  restaurantId: 2,
  restaurantName: 'Forno Vivo',
  restaurantTime: '25–35 min',
  available: true,
  rating: 4.7,
  serves: 2,
  addons: [
    { id: 9, name: 'Borda recheada', price: 8 },
  ]
},
{
  id: 8,  // usa próximo ID livre
  name: 'Pizza de Bacon com Requeijão',
  description: 'Pizza de Bacon com Requeijão: Bacon frito com requeijão cremoso e mussarela.',
  price: 44.90,
  image: 'https://images.unsplash.com/photo-1782402481918-3f558edff05e?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  category: 'Pizzas',
  restaurantId: 2,
  restaurantName: 'Forno Vivo',
  restaurantTime: '25–35 min',
  available: true,
  rating: 4.7,
  serves: 2,
  addons: [
    { id: 9, name: 'Borda recheada', price: 8 },
  ]
},
{
    id: 9, name: 'Burguer Simples',
    description: 'Carne, queijo, alface, tomate e maionese no pão.',
    price: 29.9, image: 'https://images.unsplash.com/photo-1586816001966-79b736744398?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Burgers', restaurantId: 1, restaurantName: 'Brasa Burger', restaurantTime: '25–35 min',
    available: true, rating: 4.9, isTop: true, serves: 1,
    addons: [{ id: 1, name: 'Cheddar extra', price: 4 }, { id: 2, name: 'Bacon crocante', price: 6 }],
  },
  {
    id: 10, name: 'Burguer Special de Frango',
    description: 'Pão: Tipo brioche, frango empanado (crispy), tomate, alface e catupiry',
    price: 39.9, image: 'https://images.unsplash.com/photo-1615297928064-24977384d0da?q=80&w=1112&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Burgers', restaurantId: 1, restaurantName: 'Brasa Burger', restaurantTime: '25–35 min',
    available: true, rating: 4.9, isTop: true, serves: 1,
    addons: [{ id: 1, name: 'Cheddar extra', price: 4 }, { id: 2, name: 'Bacon crocante', price: 6 }],
  },
  {
    id: 11, name: 'Burguer Duplo com Bacon',
    description: 'Pão: Tipo brioche, 2 hambúrgueres de carne bovina, 4 fatias de bacon crocante, cheddar, tomate, alface',
    price: 59.9, image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?q=80&w=1068&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Burgers', restaurantId: 1, restaurantName: 'Brasa Burger', restaurantTime: '25–35 min',
    available: true, rating: 5.0, isTop: true, serves: 1,
    addons: [{ id: 1, name: 'Cheddar extra', price: 4 }, { id: 2, name: 'Bacon crocante', price: 6 }],
  },
  {
    id: 12, name: 'Burguer Chocolate com Morangos',
    description: 'Pão, chocolate, morangos, queijo',
    price: 59.9, image: 'https://images.unsplash.com/photo-1743187374785-5efa2d548ac4?q=80&w=764&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Burgers', restaurantId: 1, restaurantName: 'Brasa Burger', restaurantTime: '25–35 min',
    available: true, rating: 4.9, isTop: true, serves: 1,
    addons: [{ id: 1, name: 'Cheddar extra', price: 4 }, { id: 2, name: 'Bacon crocante', price: 6 }],
  },
  {
    id: 13, name: 'Poke Bowl Especial da Casa',
    description: 'Base de arroz branco, cubos de peixe cru avermelhado (estilo atum) com cebolinho, fatias claras na lateral, cenoura ralada, edamame, couve roxa, pepino, abacate e sementes de sésamo pretas e brancas.',
    price: 34.9, image: 'https://images.unsplash.com/photo-1597958792579-bd3517df6399?q=80&w=688&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Bowls', restaurantId: 3, restaurantName: 'Verde Mesa', restaurantTime: '30–40 min',
    available: true, rating: 4.9, serves: 1,
    addons: [{ id: 5, name: 'Frango grelhado', price: 7 }, { id: 6, name: 'Abacate extra', price: 4 }],
  },
   {
    id: 14, name: 'Bowl de Frango com Arroz Escuro e Molhos',
    description: 'Base de arroz branco, base de arroz escuro, cubos de frango, milho doce, couve roxa com fios alaranjados, tomates-cereja, rodelas de pimenta vermelha, folhas verdes com rebentos e molhos cremosos verde e alaranjado.bos de peixe cru avermelhado (estilo atum) com cebolinho, fatias claras na lateral, cenoura ralada, edamame, couve roxa, pepino, abacate e sementes de sésamo pretas e brancas.',
    price: 34.9, image: 'https://images.unsplash.com/photo-1668665771757-4d42737d295a?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Bowls', restaurantId: 3, restaurantName: 'Verde Mesa', restaurantTime: '30–40 min',
    available: true, rating: 5.0, serves: 1,
    addons: [{ id: 5, name: 'Frango grelhado', price: 7 }, { id: 6, name: 'Abacate extra', price: 4 }],
  },
   {
    id: 15, name: 'Açaí completo',
    description: 'Creme de açaí batido + frutas picadas, leite condensado e/ou leite em pó Finalização com mais açaí, granola para crocância e coberturas como calda de chocolate ou sorvete.',
    price: 19.9, image: 'https://plus.unsplash.com/premium_photo-1663924211248-ed232576eeec?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Sobremesas', restaurantId: 6, restaurantName: 'Açaí da Vila', restaurantTime: '30–40 min',
    available: true, rating: 5.0, serves: 1,
  },
  {
    id: 16, name: 'Taco Chivas',
    description: 'Carne moída, cebola picada, tomate, alface, coentro, queijo (mussarela ou ralado) e guacamole, salsa, pimenta (chili), limão, mostarda e extrato de tomate.',
    price: 14.9, image: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?q=80&w=1494&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    category: 'Mexicana', restaurantId: 5, restaurantName: 'Taco Loco', restaurantTime: '30–40 min',
    available: true, rating: 4.9, serves: 1,
  },
]

function fallbackFor<T>(path: string): T | undefined {
  const [entity, idStr] = path.split('/')
  if (entity === 'users') {
    if (!idStr) return FALLBACK_USERS as unknown as T
    const id = Number(idStr)
    return (FALLBACK_USERS.find((u) => u.id === id) || null) as unknown as T
  }
  if (entity === 'restaurants') {
    if (!idStr) return FALLBACK_RESTAURANTS as unknown as T
    const id = Number(idStr)
    return (FALLBACK_RESTAURANTS.find((r) => r.id === id) || null) as unknown as T
  }
  if (entity === 'foods') {
    if (!idStr) return FALLBACK_FOODS as unknown as T
    const id = Number(idStr)
    return (FALLBACK_FOODS.find((f) => f.id === id) || null) as unknown as T
  }
  return undefined
}

// ---------------- Hooks de fetch ----------------
export async function fetchUsers(): Promise<ApiResponse<User[]>> {
  return fetchApi<User[]>('users')
}
export async function fetchUser(id: number): Promise<ApiResponse<User | null>> {
  return fetchApi<User | null>(`users/${id}`)
}
export async function fetchRestaurants(): Promise<ApiResponse<Restaurant[]>> {
  return fetchApi<Restaurant[]>('restaurants')
}
export async function fetchRestaurant(id: number): Promise<ApiResponse<Restaurant | null>> {
  return fetchApi<Restaurant | null>(`restaurants/${id}`)
}
export async function fetchFoods(): Promise<ApiResponse<Food[]>> {
  return fetchApi<Food[]>('foods')
}
export async function fetchFood(id: number): Promise<ApiResponse<Food | null>> {
  return fetchApi<Food | null>(`foods/${id}`)
}
export async function fetchFoodsByRestaurant(restaurantId: number): Promise<Food[]> {
  const { data } = await fetchFoods()
  return data.filter((f) => f.restaurantId === restaurantId)
}

export function formatPrice(n: number): string {
  return `R$ ${Number(n).toFixed(2).replace('.', ',')}`
}
