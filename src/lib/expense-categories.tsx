import {
  BusIcon,
  CircleDollarSignIcon,
  CompassIcon,
  FuelIcon,
  GiftIcon,
  HeartPulseIcon,
  HomeIcon,
  PlaneIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TicketIcon,
  UtensilsIcon,
  WifiIcon,
} from 'lucide-react'
import type React from 'react'

// Ícone + label (chave de i18n) por categoria de gasto. Compartilhado entre a tela de
// gastos e os detalhes do evento para manter ícones/traduções consistentes.
export const CATEGORY_ICONS: Record<string, { icon: React.ElementType; label: string }> = {
  Transport: { icon: BusIcon, label: 'Transport' },
  Food: { icon: UtensilsIcon, label: 'Food' },
  Accommodation: { icon: HomeIcon, label: 'Accommodation' },
  Shopping: { icon: ShoppingBagIcon, label: 'Shopping' },
  Entertainment: { icon: TicketIcon, label: 'Entertainment' },
  Flight: { icon: PlaneIcon, label: 'Flight' },
  Tour: { icon: CompassIcon, label: 'Tour' },
  Health: { icon: HeartPulseIcon, label: 'Health' },
  Insurance: { icon: ShieldCheckIcon, label: 'Insurance' },
  Communication: { icon: WifiIcon, label: 'Communication' },
  Fuel: { icon: FuelIcon, label: 'Fuel' },
  Gifts: { icon: GiftIcon, label: 'Gifts' },
  Other: { icon: CircleDollarSignIcon, label: 'Other' },
}

// Ícone padrão para categorias desconhecidas / ausentes.
export const DEFAULT_CATEGORY_ICON: React.ElementType = CircleDollarSignIcon
