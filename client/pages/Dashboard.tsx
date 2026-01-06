import { useState, useMemo, useEffect } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import ProjectGrid from "@/components/ProjectGrid";
import ProjectModal from "@/components/ProjectModal";
import { Project, Category } from "@/types";
import {
  DeleteProject,
  GetAllProjects,
  getProjectCategoriesCount,
  UpdateProject,
} from "@shared/api";
import { CreateProject, GetProjectsStatus } from "@shared/api";

// local fallback for getProjectCategories (used when '@/shared/api' is missing)
// const getProjectCategories = async (): Promise<Category[]> => {
//   return [
//     { id: "pm", name: "Product Management", icon: "pm" },
//     { id: "report", name: "Reports", icon: "report" },
//     { id: "backup", name: "Backups", icon: "backup" },
//     { id: "asset", name: "Assets", icon: "asset" },
//   ];
// };

const FALLBACK_CATEGORIES: Category[] = [
  { id: "all", name: "All Projects", icon: "all", count: 0 },
];

// const DEFAULT_PROJECTS: Project[] = [
//   {
//     id: "1",
//     projectName: "Mobile App Redesign",
//     projectCode: "MAR-2024",
//     ownerName: "Sarah Chen",
//     statusKey: "Ongoing",
//     categoryKey: "pm",
//     tools: {
//       github: "https://github.com/example/mobile-app",
//       pcb: "https://pcb.example.com/mobile",
//       trello: "https://trello.com/b/example",
//       jira: "https://jira.example.com/MAR-2024",
//     },
//   },
//   {
//     id: "2",
//     name: "API Integration",
//     code: "API-2024",
//     owner: "John Doe",
//     status: "Completed",
//     category: "pm",
//     urls: {
//       github: "https://github.com/example/api",
//       pcb: "https://pcb.example.com/api",
//       trello: "https://trello.com/b/example",
//       jira: "https://jira.example.com/API-2024",
//     },
//   },
//   {
//     id: "3",
//     name: "Q1 Performance Report",
//     code: "REP-Q1-2024",
//     owner: "Emily Johnson",
//     status: "Completed",
//     category: "report",
//     urls: {
//       github: "https://github.com/example/report",
//       pcb: "https://pcb.example.com/report",
//       trello: "https://trello.com/b/example",
//       jira: "https://jira.example.com/REP-Q1",
//     },
//   },
//   {
//     id: "4",
//     name: "Server Migration",
//     code: "SRV-2024",
//     owner: "Michael Brown",
//     status: "On Hold",
//     category: "backup",
//     urls: {
//       github: "https://github.com/example/server",
//       pcb: "https://pcb.example.com/server",
//       trello: "https://trello.com/b/example",
//       jira: "https://jira.example.com/SRV-2024",
//     },
//   },
//   {
//     id: "5",
//     name: "Asset Inventory",
//     code: "AST-2024",
//     owner: "Lisa Wang",
//     status: "Ongoing",
//     category: "asset",
//     urls: {
//       github: "https://github.com/example/asset",
//       pcb: "https://pcb.example.com/asset",
//       trello: "https://trello.com/b/example",
//       jira: "https://jira.example.com/AST-2024",
//     },
//   },
//   {
//     id: "6",
//     name: "Backup System Setup",
//     code: "BKP-2024",
//     owner: "David Lee",
//     status: "Ongoing",
//     category: "backup",
//     urls: {
//       github: "https://github.com/example/backup",
//       pcb: "https://pcb.example.com/backup",
//       trello: "https://trello.com/b/example",
//       jira: "https://jira.example.com/BKP-2024",
//     },
//   },
// ];

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [statusList, setStatusList] = useState<any[]>([]);
  const [statusMap, setStatusMap] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState<any>({
    categoryKey: "",
    projectCode: "",
    projectName: "",
    ownerName: "",
    statusKey: "",
    toosl: [
      {
        name: "github",
        url: "",
      },
      { name: "pcb", url: "" },
      { name: "trello", url: "" },
      { name: "jira", url: "" },
    ],
  });

  useEffect(() => {
    let mounted = true;
    getProjectCategoriesCount().then((data) => {
      if (!mounted) return;
console.log("-----categories data-----", data);
      setCategories([
        { id: "all", name: "All Projects", icon: "all", count: projects.length },
        ...data,
      ]);
    });

    return () => {
      mounted = false;
    };
  }, [projects.length]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "all") {
      return projects;
    }
    return projects.filter((p) => p.categoryKey === selectedCategory);
  }, [projects, selectedCategory]);

  const categoryCounts: Record<string, number> = useMemo(() => {
    const counts: Record<string, number> = {};
    projects.forEach((project) => {
      const key = project.categoryKey;
      counts[key] = (counts[key] || 0) + 1;
    });
    counts["all"] = projects.length;
    return counts;
  }, [projects]);

  const handleAddProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleEditProject = (project: Project) => {
    console.log("99999", project);

    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteProject = async (id: string) => {
    //      const payload = {
    //   id: project?.id,
    //   projectCode: formData.projectCode,
    //   projectName: formData.projectName,
    //   ownerName: formData.ownerName,
    //   categoryKey: Number(formData.categoryKey),
    //   statusKey: Number(formData.statusKey),
    //   modifiedDate: new Date().toISOString(),
    //   modifiedBy: "admin",
    //   tools: formData.tools?.filter(t => t.url),
    // };
    try {
      await DeleteProject(id);

      // UI se remove
      setProjects((prev) => prev.filter((project) => project.id !== id));

      console.log("Project deleted successfully");
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleSaveProject = async (project: Project) => {
    if (editingProject) {
      // Edit existing project: call UpdateProject API
      const payload = {
        id: project.id,
        projectCode: project.projectCode,
        projectName: project.projectName,
        ownerName: project.ownerName,
        categoryKey: Number(project.categoryKey),
        statusKey: Number(project.statusKey),
        modifiedDate: new Date().toISOString(),
        modifiedBy: "admin",
        tools: (project?.tools || [])
          .filter((tool: any) => tool.url)
          .map((tool: any) => ({ name: tool?.name, url: tool?.url })),
      };
      try {
        await UpdateProject(project.id, payload);
        setProjects((prev) =>
          prev.map((p) =>
            p.id === project.id
              ? {
                  ...p,
                  ...project,
                  statusName:
                    statusMap[String(project.statusKey)] || project.statusName,
                }
              : p,
          ),
        );
        console.log("Project updated successfully");
      } catch (error) {
        console.error("Update project failed", error);
      }
    } else {
      // Add new project
      console.log("formdata------11222-----------", project);

      const payload = {
        projectCode: project.projectCode,
        projectName: project.projectName,
        ownerName: project.ownerName,
        categoryKey: Number(project.categoryKey),
        statusKey: Number(project.statusKey),
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        createdBy: "admin",
        modifiedBy: "admin",
        tools: (project?.tools || [])
          .filter((tool: any) => tool.url)
          .map((tool: any) => ({ name: tool?.name, url: tool?.url })),
      };
      try {
        const res = await CreateProject(payload);
        console.log("Project added successfully", res);
        const created = res?.data
          ? res.data
          : { ...project, id: Date.now().toString() };
        // enrich with statusName if available
        const withName = {
          ...created,
          statusName:
            statusMap[String(created.statusKey)] || project.statusName,
        };
        setProjects((prev) => [withName, ...prev]);
      } catch (error) {
        console.error("Add project failed", error);
      }
    }
    setIsModalOpen(false);
    setEditingProject(null);
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statusesRes, projectsRes] = await Promise.all([
          GetProjectsStatus(),
          GetAllProjects(),
        ]);
        const statuses = (statusesRes?.data || []).map((s: any) => ({
          statusKey: s.statusKey ?? s.id ?? s.key,
          statusName: s.statusName ?? s.name ?? s.value,
        }));
        setStatusList(statuses);
        const map: Record<string, string> = {};
        statuses.forEach((s: any) => (map[String(s.statusKey)] = s.statusName));
        setStatusMap(map);

        const projectsData = projectsRes?.data || [];
        const enriched = projectsData.map((p: any) => ({
          ...p,
          statusName:
            map[String(p.statusKey)] || p.statusName || String(p.statusKey),
        }));
        setProjects(enriched);
      } catch (error) {
        console.log("--------------", error);
      }
    };
    fetchAll();
  }, []);
  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <Sidebar
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categoryCounts={categoryCounts}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onAddProject={handleAddProject} />

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-background">
          <div className="p-8">
            <div className="max-w-7xl mx-auto">
              <div className="mb-10">
                <h2 className="text-4xl font-bold text-card-foreground">
                  {categories.find((c) => c.id === selectedCategory)?.name}
                </h2>
                <p className="text-muted-foreground mt-3 text-base">
                  {filteredProjects.length} project
                  {filteredProjects.length !== 1 ? "s" : ""} found
                </p>
              </div>

              {filteredProjects.length > 0 ? (
                <ProjectGrid
                  projects={filteredProjects}
                  onEdit={handleEditProject}
                  onDelete={handleDeleteProject}
                />
              ) : (
                <div className="text-center py-20">
                  <p className="text-muted-foreground text-lg font-medium">
                    No projects found in this category
                  </p>
                  <button
                    onClick={handleAddProject}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:shadow-lg transition-shadow font-semibold"
                  >
                    <span>Create your first project</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}

      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
        project={editingProject}
        categories={categories.filter((c) => c.id !== "all")}
      />
    </div>
  );
}
