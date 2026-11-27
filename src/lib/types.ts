// Tipos dos dados consumidos da API apifakedelivery.vercel.app
// (com campos opcionais para tolerância a variações no payload real)

export interface User {
  id: number | string 
  name: string
  email?: string
  phone?: string
  address?: string
  city?: string
  avatar?: string
  role?: string
  bio?: string
  tags?: string[]
  stats?: { favorites: number; reviews: number; since: string }
  taste?: string
  neighborhood?: string
  favoriteCount?: number
  recommendedRestaurantId?: number
  review?: { text: string; date: string; stars: number }
  createdAt?: string
}

export interface Restaurant {
  id: number
  name: string
  description?: string
  image?: string
  cover?: string
  category?: string
  cuisine?: string
  rating?: number
  reviews?: number
  deliveryTime?: string
  deliveryFee?: number
  freeDelivery?: boolean
  priceRange?: string
  address?: string
  hours?: string
  isOpen?: boolean
  distance?: string
  featured?: boolean
  badge?: string
}

export interface FoodAddon {
  id: number
  name: string
  price: number
}

export interface Food {
  id: number
  name: string
  description?: string
  price: number
  image?: string
  category?: string
  restaurantId?: number
  restaurantName?: string
  restaurantTime?: string
  available?: boolean
  rating?: number
  isTop?: boolean
  serves?: number
  addons?: FoodAddon[]
}

export type Entity = 'users' | 'restaurants' | 'foods'

// Item do carrinho
export interface CartItem {
  key: string // `${foodId}::${addonIdsSorted}`
  food: {
    id: number
    name: string
    price: number
    image?: string
    restaurantName?: string
    addons: FoodAddon[]
  }
  qty: number
  addonIds: number[]
}

// Pedido salvo no banco
export interface OrderRow {
  id: string
  user_id: string
  total: number
  delivery_fee: number
  status: string
  created_at: string
  address_summary?: string | null
  items: OrderItemRow[]
}

export interface OrderItemRow {
  id: string
  order_id: string
  food_id: number
  food_name: string
  food_image?: string | null
  restaurant_name?: string | null
  unit_price: number
  qty: number
  addons: FoodAddon[] | null
  line_total: number
}

// Perfil do usuário logado (vindo do Supabase)
export interface Profile {
  id: string
  email: string
  displayName?: string
}
