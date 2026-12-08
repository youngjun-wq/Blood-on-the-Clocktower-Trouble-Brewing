import {
  Bell,
  BookOpen,
  Cross,
  Crosshair,
  Crown,
  Eye,
  Feather,
  Flame,
  FlaskConical,
  Glasses,
  HeartHandshake,
  Landmark,
  Moon,
  ScrollText,
  Search,
  Shield,
  Shirt,
  Skull,
  Sparkles,
  Sun,
  Utensils,
  Wine,
} from 'lucide-react';
import React from 'react';

interface RoleIconProps {
  iconKey: string;
  className?: string;
}

export const RoleIcon: React.FC<RoleIconProps> = ({ iconKey, className = 'w-4 h-4' }) => {
  switch (iconKey) {
    case 'shirt':
      return <Shirt className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'heart-handshake':
      return <HeartHandshake className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'scroll':
      return <ScrollText className={className} />;
    case 'cross':
      return <Cross className={className} />;
    case 'feather':
      return <Feather className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'crosshair':
      return <Crosshair className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'wine':
      return <Wine className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'bell':
      return <Bell className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'glasses':
      return <Glasses className={className} />;
    case 'skull':
      return <Skull className={className} />;
    default:
      return <Sparkles className={className} />;
  }
};
