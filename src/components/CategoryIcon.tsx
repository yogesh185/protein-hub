import {
  Cookie,
  CupSoda,
  Dumbbell,
  Flame,
  Package,
  Pill,
  Scale,
  Zap,
} from "lucide-react";

export function CategoryIcon({
  icon,
  className = "w-7 h-7",
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case "dumbbell":
      return <Dumbbell className={className} strokeWidth={1.6} />;
    case "zap":
      return <Zap className={className} strokeWidth={1.6} />;
    case "flame":
      return <Flame className={className} strokeWidth={1.6} />;
    case "pill":
      return <Pill className={className} strokeWidth={1.6} />;
    case "scale":
      return <Scale className={className} strokeWidth={1.6} />;
    case "cookie":
      return <Cookie className={className} strokeWidth={1.6} />;
    case "cup-soda":
      return <CupSoda className={className} strokeWidth={1.6} />;
    default:
      return <Package className={className} strokeWidth={1.6} />;
  }
}
