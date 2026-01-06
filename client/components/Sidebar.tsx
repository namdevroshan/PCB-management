import { Category } from "@/types";
import {
  LayoutGrid,
  Briefcase,
  FileText,
  Package,
  HardDrive,
} from "lucide-react";

interface SidebarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  categoryCounts: Record<string, number>;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  all: <LayoutGrid className="w-5 h-5" />,
  pm: <Briefcase className="w-5 h-5" />,
  report: <FileText className="w-5 h-5" />,
  asset: <Package className="w-5 h-5" />,
  backup: <HardDrive className="w-5 h-5" />,
};

export default function Sidebar({
  categories,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
}: SidebarProps) {
  return (
    <aside className="w-64 bg-card border-r border-border overflow-y-auto">
      <div className="p-6">
        <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-6">
          Categories
        </h2>

        <nav className="space-y-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onSelectCategory(category.id)}
              className={`w-full flex  items-center justify-between px-4 py-3 rounded-lg font-medium transition-all ${
                selectedCategory === category.id
                  ? "bg-primary text-white shadow-md"
                  : "text-card-foreground hover:bg-secondary hover:bg-opacity-20"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex-shrink-0 ${
                    selectedCategory === category.id
                      ? "text-white"
                      : "text-primary"
                  }`}
                >
                  {ICON_MAP[category.icon]}
                </span>
                <span>{category.name}</span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                  selectedCategory === category.id
                    ? "bg-white bg-opacity-20 text-white"
                    : "bg-secondary bg-opacity-20 text-white font-semibold"
                }`}
              >
                {categoryCounts[category.id] || 0}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
