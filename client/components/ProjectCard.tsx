import { Project, ProjectStatus } from "@/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Github,
  Zap,
  Trello,
  CheckSquare,
  MoreVertical,
  Edit2,
  Trash2,
  Hash,
  User,
} from "lucide-react";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

const STATUS_CONFIG: Record<ProjectStatus, { color: string; bgColor: string }> =
  {
    Ongoing: {
      color: "text-amber-700 dark:text-amber-300",
      bgColor: "bg-amber-100 dark:bg-amber-900 dark:bg-opacity-40",
    },
    Completed: {
      color: "text-emerald-700 dark:text-emerald-300",
      bgColor: "bg-emerald-100 dark:bg-emerald-900 dark:bg-opacity-40",
    },
    "On Hold": {
      color: "text-slate-700 dark:text-slate-300",
      bgColor: "bg-slate-100 dark:bg-slate-800",
    },
  };

// Map numeric status keys from API to color config
const STATUS_KEY_CONFIG: Record<string, { color: string; bgColor: string }> = {
  // 1 -> ON GOING
  "1": {
    color: "text-amber-700 dark:text-amber-300",
    bgColor: "bg-amber-100 dark:bg-amber-900 dark:bg-opacity-40",
  },
  // 2 -> ON HOLD
  "2": {
    color: "text-slate-700 dark:text-slate-300",
    bgColor: "bg-slate-100 dark:bg-slate-800",
  },
  // 3 -> COMPLETED
  "3": {
    color: "text-emerald-700 dark:text-emerald-300",
    bgColor: "bg-emerald-100 dark:bg-emerald-900 dark:bg-opacity-40",
  },
  // 4 -> NOT STARTED
  "4": {
    color: "text-slate-700 dark:text-slate-300",
    bgColor: "bg-slate-100 dark:bg-slate-800",
  },
};

const GRADIENT_OPTIONS = [
  "bg-gradient-to-r from-[#004474] to-[#0a5a6f]",
  "bg-gradient-to-r from-[#003b63] to-[#004474]",
  "bg-gradient-to-r from-[#004474] to-[#006a88]",
  "bg-gradient-to-r from-[#00324f] to-[#004474]",
  "bg-gradient-to-r from-[#004474] to-[#005d7a]",
];

// const getGradientForProject = (projectId: string): string => {
//   const hash =
//     projectId.charCodeAt(0) + projectId.charCodeAt(projectId.length - 1);
//   return GRADIENT_OPTIONS[hash % GRADIENT_OPTIONS.length];
// };


const getGradientForProject = (projectId?: string): string => {
  if (!projectId || projectId.length === 0) {
    return GRADIENT_OPTIONS[0]; 
  }

  const hash =
    projectId.charCodeAt(0) +
    projectId.charCodeAt(projectId.length - 1);

  return GRADIENT_OPTIONS[hash % GRADIENT_OPTIONS.length];
};


export default function ProjectCard({
  project,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const statusConfig = STATUS_CONFIG[project.statusKey];
  const gradientClass = getGradientForProject(project.id);
  const statusLabel = (project as any).statusName ?? String(project.statusKey);
  const resolvedStatusConfig = STATUS_KEY_CONFIG[String(project.statusKey)] ||
    STATUS_CONFIG[statusLabel as any] || {
      color: "text-slate-700 dark:text-slate-300",
      bgColor: "bg-slate-100 dark:bg-slate-800",
    };

  const getToolUrl = (tools: any, name: string) => {
    if (!tools) return undefined;
    if (Array.isArray(tools)) {
      const t = tools.find((x: any) => x.name === name);
      return t?.url;
    }
    return (tools as any)[name];
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-shadow dark:hover:shadow-lg dark:hover:shadow-black/30">
      {/* Card Header with gradient background */}
      <div className={`${gradientClass} p-3 text-white`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white">
              {project?.projectName}
            </h3>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white hover:bg-opacity-20"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(project)}>
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Project
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete(project.id)}
                className="text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6">
        <div className=" py-4 flex flex-wrap items-center gap-3">
          {/* Project Code */}
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-medium">
            <Hash className="w-3.5 h-3.5" />
            {project?.projectCode}
          </span>

          {/* Owner */}
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-medium">
            <User className="w-3.5 h-3.5" />
            {project?.ownerName}
          </span>

          <span
            className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full ${resolvedStatusConfig.bgColor} ${resolvedStatusConfig.color}`}
          >
            {statusLabel}
          </span>
        </div>

        {/* Status Badge */}
        {/* <div className="mb-6">
          <span
            className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
          >
            {project.status}
          </span>
        </div> */}

        {/* Links Section */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Links
          </p>
          <div className="flex flex-wrap gap-2">
            {getToolUrl(project.tools, "github") && (
              <a
                href={getToolUrl(project.tools, "github")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary bg-opacity-15 hover:bg-opacity-25 dark:bg-opacity-20 dark:hover:bg-opacity-30 transition-colors text-white font-semibold text-xs"
                title="GitHub Repository"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
            )}

            {getToolUrl(project.tools, "pcb") && (
              <a
                href={getToolUrl(project.tools, "pcb")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary bg-opacity-15 hover:bg-opacity-25 dark:bg-opacity-20 dark:hover:bg-opacity-30 transition-colors text-white font-semibold text-xs"
                title="PCB Link"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>PCB</span>
              </a>
            )}

            {getToolUrl(project.tools, "trello") && (
              <a
                href={getToolUrl(project.tools, "trello")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary bg-opacity-15 hover:bg-opacity-25 dark:bg-opacity-20 dark:hover:bg-opacity-30 transition-colors text-white font-semibold text-xs"
                title="Trello Board"
              >
                <Trello className="w-3.5 h-3.5" />
                <span>Trello</span>
              </a>
            )}

            {getToolUrl(project.tools, "jira") && (
              <a
                href={getToolUrl(project.tools, "jira")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary bg-opacity-15 hover:bg-opacity-25 dark:bg-opacity-20 dark:hover:bg-opacity-30 transition-colors text-white font-semibold text-xs"
                title="Jira Ticket"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Jira</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
