import { useEffect, useState } from "react";
import { Project, Category, ProjectStatus } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { GetProjectsStatus } from "@shared/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// API calls are handled by parent to avoid duplicate requests
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { log } from "console";

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  project: Project | null;
  categories: Category[];
}
const toolPlaceholders: Record<string, string> = {
  github: "https://github.com/your-repo",
  jira: "https://jira.example.com/PROJECT-123",
  pcb: "https://pcb.example.com/project",
  trello: "https://trello.com/b/board-id",
};
const projectsLinks: Record<string, string> = {
  github: "GitHub Repository",
  pcb: "PCB Link",
  trello: "Trello Board",
  jira: "Jira Ticket",
};

const STATUS_OPTIONS: ProjectStatus[] = ["Ongoing", "Completed", "On Hold"];

export default function ProjectModal({
  isOpen,
  onClose,
  onSave,
  project,
  categories,
}: ProjectModalProps) {
  const [formData, setFormData] = useState<Project>({
    id: "",
    projectName: "",
    projectCode: "",
    ownerName: "",
    statusKey: "Ongoing",
    categoryKey: "",
    tools: [
      {
        name: "github",
        url: "",
      },
      { name: "pcb", url: "" },
      { name: "trello", url: "" },
      { name: "jira", url: "" },
    ],
  });

  // const [projects, setProjects] = useState<any[]>([]);
  const [statusList, setStatusList] = useState<any[]>([]);

  interface ProjectStatus {
    statusKey: number;
    statusName: string;
  }

  // useEffect(() => {
  //   if (project) {
  //     console.log("=============68=========", project);
  //     setFormData({
  //       ...project,
  //       statusKey: String((project as any).statusKey),
  //     });
  //   } else {
  //     setFormData({
  //       id: "",
  //       projectName: "",
  //       projectCode: "",
  //       ownerName: "",
  //       statusKey: "Ongoing",
  //       categoryKey: categories[0]?.id || "",
  //       tools: [
  //         {
  //           name: "github",
  //           url: "",
  //         },
  //         { name: "pcb", url: "" },
  //         { name: "trello", url: "" },
  //         { name: "jira", url: "" },
  //       ],
  //     });
  //   }
  // }, [project, isOpen, categories]);


  useEffect(() => {
  if (project) {
    setFormData({
      ...project,
      categoryKey: String(project.categoryKey),
      statusKey: String(project.statusKey),
      tools: project.tools?.length
        ? project.tools
        : [
            { name: "github", url: "" },
            { name: "pcb", url: "" },
            { name: "trello", url: "" },
            { name: "jira", url: "" },
          ],
    });
  } else {
    setFormData({
      id: "",
      projectName: "",
      projectCode: "",
      ownerName: "",
      statusKey: "1",
      categoryKey: categories[0]?.id || "",
      tools: [
        { name: "github", url: "" },
        { name: "pcb", url: "" },
        { name: "trello", url: "" },
        { name: "jira", url: "" },
      ],
    });
  }
}, [project, isOpen, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      formData.projectName &&
      formData.projectCode &&
      formData.ownerName &&
      formData.categoryKey
    ) {
      console.log("--------------formData-----------------", formData);

      const payload = {
        id: project?.id,
        projectCode: formData.projectCode,
        projectName: formData.projectName,
        ownerName: formData.ownerName,
        categoryKey: Number(formData.categoryKey),
        statusKey: Number(formData.statusKey),
        modifiedDate: new Date().toISOString(),
        modifiedBy: "admin",
        tools: getToolsArray(formData.tools).filter((t) => t.url),
      };
      // Delegate API calls to parent to avoid duplicate requests.
      onSave(payload);
      onClose();
    }
  };

  const handleInputChange = (field: keyof Project, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const getToolsArray = (data?: Project["tools"]) => {
    const toolsData = data ?? formData.tools;
    if (!toolsData) return [] as { name: string; url: string }[];
    if (Array.isArray(toolsData)) return toolsData;
    return Object.keys(toolsData as any).map((k) => ({
      name: k,
      url: (toolsData as any)[k],
    }));
  };

  const handleUrlChange = (name: string, value: string) => {
    setFormData((prev) => {
      const toolsArr = Array.isArray(prev.tools)
        ? prev.tools.slice()
        : Object.keys(prev.tools || {}).map((k) => ({
            name: k,
            url: (prev.tools as any)[k],
          }));
      const idx = toolsArr.findIndex((t) => t.name === name);
      if (idx >= 0) toolsArr[idx] = { ...toolsArr[idx], url: value };
      else toolsArr.push({ name, url: value });
      return {
        ...prev,
        tools: toolsArr,
      };
    });
  };

  useEffect(() => {
    const fetchProjectStatus = async () => {
      try {
        const res: any = await GetProjectsStatus();
        console.log("response--------------------", res);

        const list = (res?.data || [])
          .map((item: any) => ({
            statusKey: item.statusKey ?? item.id ?? item.key,
            statusName: item.statusName ?? item.name ?? item.value,
          }))
          .filter(Boolean);

        // dedupe by statusKey (stringified) to avoid duplicate entries in UI
        const unique = Array.from(
          new Map(list.map((it: any) => [String(it.statusKey), it])).values(),
        );
        setStatusList(unique);
      } catch (error) {
        console.log("failed to fetch api ", error);
      }
    };
    fetchProjectStatus();
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            {project ? "Edit Project" : "Add New Project"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-semibold">
                Project Name
              </Label>
              <Input
                id="name"
                value={formData.projectName}
                onChange={(e) =>
                  handleInputChange("projectName", e.target.value)
                }
                placeholder="Enter project name"
                required
                className="h-10 text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="code" className="font-semibold">
                Project Code
              </Label>
              <Input
                id="code"
                value={formData.projectCode}
                onChange={(e) =>
                  handleInputChange("projectCode", e.target.value)
                }
                placeholder="e.g., PRJ-2024"
                required
                className="h-10 text-base"
              />
            </div>
          </div>

          {/* Owner and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="owner" className="font-semibold">
                Owner Name
              </Label>
              <Input
                id="owner"
                value={formData.ownerName}
                onChange={(e) => handleInputChange("ownerName", e.target.value)}
                placeholder="Enter owner name"
                required
                className="h-10 text-base"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status" className="font-semibold">
                Status
              </Label>
              <Select
                value={formData.statusKey}
                onValueChange={(value) => handleInputChange("statusKey", value)}
              >
                <SelectTrigger id="status" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusList?.map((status) => (
                    <SelectItem
                      key={status.statusKey}
                      value={String(status.statusKey)}
                    >
                      {status.statusName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="font-semibold">
              Category
            </Label>
            <Select
              value={formData.categoryKey}
              onValueChange={(value) => handleInputChange("categoryKey", value)}
            >
              <SelectTrigger id="category" className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* URLs Section */}
          <div className="pt-6 border-t border-border">
            <h3 className="text-base font-bold mb-4 text-foreground">
              Project Links (Optional)
            </h3>
            <div className="space-y-3">
              {getToolsArray().map((item: any, index: any) => {
                console.log("9999999", item);
                return (
                  <div key={index} className="space-y-2">
                    {/* <Label htmlFor="github" className="font-semibold">{item?.url=="github"?"GitHub Repository":item.url=='pcb'?'PCB Link':item?.url=="trello"?'Trello Board':"Jira Ticket"}</Label> */}
                    <Label htmlFor={item.name} className="font-semibold">
                      {projectsLinks[item?.name]}
                    </Label>
                    <Input
                      id={item?.name}
                      type="url"
                      value={item.url||""}
                      onChange={(e) =>
                        handleUrlChange(item?.name, e.target.value)
                      }
                      placeholder={toolPlaceholders[item.name]}
                      className="h-10 text-base"
                    />
                  </div>
                );
              })}

              {/* <div className="space-y-2">
                <Label htmlFor="pcb" className="font-semibold">PCB Link</Label>
                <Input
                  id="pcb"
                  type="url"
                  value={formData?.tools[1]?.url}
                  onChange={(e) => handleUrlChange("pcb", e.target.value)}
                  placeholder="https://pcb.example.com/..."
                  className="h-10 text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="trello" className="font-semibold">Trello Board</Label>
                <Input
                  id="trello"
                  type="url"
                  value={formData?.tools[2]?.url}
                  onChange={(e) => handleUrlChange("trello", e.target.value)}
                  placeholder="https://trello.com/b/..."
                  className="h-10 text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jira" className="font-semibold">Jira Ticket</Label>
                <Input
                  id="jira"
                  type="url"
                  value={formData?.tools[3]?.url}
                  onChange={(e) => handleUrlChange("jira", e.target.value)}
                  placeholder="https://jira.example.com/..."
                  className="h-10 text-base"
                />
              </div> */}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={onClose}
              type="button"
              className="h-10 px-6"
            >
              Cancel
            </Button>
            <Button type="submit" className="h-10 px-6">
              {project ? "Update Project" : "Add Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
