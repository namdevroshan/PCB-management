import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import logoSrc from "@/image/saa-black-logo 1.png";

interface HeaderProps {
  onAddProject: () => void;
}

export default function Header({ onAddProject }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border">
      <div className="px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-15 h-15 rounded-lg flex items-center justify-center overflow-hidden bg-white">
            <img src={logoSrc} alt="logo" className="w-full h-full object-contain" />
          </div>
          {/* <div>
            <h1 className="text-xl font-bold text-card-foreground">ProjectHub</h1>
            <p className="text-xs text-muted-foreground">Project Management</p>
          </div> */}
        </div>

        <Button onClick={onAddProject} className="gap-2 h-10 px-5 text-sm font-semibold shadow-lg hover:shadow-xl transition-shadow">
          <Plus className="w-4 h-4" />
          Add Project
        </Button>
      </div>
    </header>
  );
}
