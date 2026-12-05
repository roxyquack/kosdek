import { Bike, CarFront, CookingPot, Droplets, House, Leaf, PlugZap, ShowerHead, Snowflake, TimerOff, Users, Wifi, Zap } from 'lucide-react';

export const features = {
  'Free Wi-Fi': { icon: Wifi, short: 'Wi-Fi' },
  AC: { icon: Snowflake, short: 'AC' },
  'Kamar Mandi Dalam': { icon: ShowerHead, short: 'Ensuite' },
  'Parkir Motor': { icon: Bike, short: 'Motor' },
  'Parkir Mobil': { icon: CarFront, short: 'Car' },
  'Dapur Bersama': { icon: CookingPot, short: 'Kitchen' },
  'Termasuk Listrik': { icon: PlugZap, short: 'Power incl.' },
  'Token Listrik': { icon: Zap, short: 'Token' },
  'Bebas Jam Malam': { icon: TimerOff },
  'Boleh Bawa Tamu': { icon: Users },
  'Lingkungan Tenang': { icon: Leaf },
  'Bebas Banjir': { icon: Droplets },
};

export function FeatureIcon({ tag, size = 16 }) {
  const Icon = features[tag]?.icon ?? House;
  return <Icon size={size} strokeWidth={1.8} aria-hidden />;
}

export function BrandMark() {
  return <span className="brand-mark"><House size={21} strokeWidth={2.35} aria-hidden /></span>;
}
