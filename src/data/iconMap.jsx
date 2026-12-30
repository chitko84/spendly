import {
  Utensils, Car, ShoppingBag, GraduationCap, Film, Receipt,
  Wallet, CircleEllipsis, Home, Plane, HeartPulse, Coffee,
  Gift, Briefcase, Smartphone, Wifi, Zap, Fuel, Bus,
  Train, Bike, Dumbbell, Music, Gamepad2, BookOpen, Baby,
  PawPrint, Landmark, CreditCard, Tag
} from 'lucide-react';

// Map of icon name strings to Lucide components
export const ICON_MAP = {
  Utensils,
  Car,
  ShoppingBag,
  GraduationCap,
  Film,
  Receipt,
  Wallet,
  CircleEllipsis,
  Home,
  Plane,
  HeartPulse,
  Coffee,
  Gift,
  Briefcase,
  Smartphone,
  Wifi,
  Zap,
  Fuel,
  Bus,
  Train,
  Bike,
  Dumbbell,
  Music,
  Gamepad2,
  BookOpen,
  Baby,
  PawPrint,
  Landmark,
  CreditCard,
};

// Valid icon names list
export const VALID_ICON_NAMES = Object.keys(ICON_MAP);

// Render a Lucide icon by its string name
export function renderIcon(name, size = 18) {
  const Icon = ICON_MAP[name];
  if (Icon) return <Icon size={size} />;
  return <Tag size={size} />;
}
