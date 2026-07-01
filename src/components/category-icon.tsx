import {
  Headphones,
  Lamp,
  Shirt,
  Sparkles,
  Tent,
  BookOpen,
  Package,
  type LucideProps,
} from "lucide-react";

const MAP: Record<string, React.ComponentType<LucideProps>> = {
  Headphones,
  Lamp,
  Shirt,
  Sparkles,
  Tent,
  BookOpen,
};

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = MAP[name] ?? Package;
  return <Icon {...props} />;
}
