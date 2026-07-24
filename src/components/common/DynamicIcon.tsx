import React from 'react';
import * as LucideIcons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
  color?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({
  name,
  className = 'w-5 h-5',
  size,
  color,
}) => {
  // Try to find icon in LucideIcons map
  const IconComponent = (LucideIcons as Record<string, React.ElementType>)[name] || LucideIcons.Folder;

  return <IconComponent className={className} size={size} style={color ? { color } : undefined} />;
};

// Common icon options available for user pickers
export const AVAILABLE_ICONS = [
  'Home',
  'Building',
  'Building2',
  'Key',
  'Zap',
  'Droplet',
  'Wifi',
  'Car',
  'Fuel',
  'Bus',
  'Navigation',
  'Smartphone',
  'Utensils',
  'UtensilsCrossed',
  'ShoppingBag',
  'ShoppingBasket',
  'Pizza',
  'Shirt',
  'Tv',
  'Paperclip',
  'PenTool',
  'Briefcase',
  'HeartPulse',
  'Pill',
  'Stethoscope',
  'GraduationCap',
  'BookOpen',
  'Award',
  'Film',
  'Clapperboard',
  'Gamepad2',
  'Plane',
  'PlaneTakeoff',
  'Hotel',
  'Landmark',
  'CreditCard',
  'Percent',
  'Receipt',
  'Gift',
  'TrendingUp',
  'Laptop',
  'Coins',
  'Wallet',
  'Shield',
  'Coffee',
  'Dumbbell',
  'PiggyBank',
  'DollarSign',
  'Layers',
  'Tag',
];
