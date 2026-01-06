export type ProjectStatus = "Ongoing" | "Completed" | "On Hold";
export interface Tool {
  name: string;
  url: string;
}

export interface Project {
  id: string;
  projectName: string;
  projectCode: string;
  ownerName: string;
  statusKey: ProjectStatus;
  categoryKey: string;
  tools: Tool[ ];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count?: number;
}
