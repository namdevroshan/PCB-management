  /**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
import axios from "axios";
 export const API_BASE_URL = "https://vibeappop.saa.ai/";
export interface DemoResponse {
  message: string;
}
export type Category = {
  id: string;
  name: string;
  icon: string;
};


// getProjectCategoriesCount
export const getProjectCategoriesCount = async (): Promise<Category[]> => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}PCBManagement/api/PCBManagement/GetProjectCategoriesCount`,
    );

    return res.data.categories
.map((item: any) => ({
      id: String(item.categoryKey),
      name: item.categoryName,
      icon: "folder",
      count: item.count,
    }));
  } catch (error) {
    console.error("Category API failed:", error);
    return [];
  }
};

// getProjectCategories
// export const getProjectCategories = async (): Promise<Category[]> => {
//   try {
//     const res = await axios.get(
//       `${API_BASE_URL}PCBManagement/api/PCBManagement/GetProjectCategories`,
//     );

//     return res.data.map((item: any) => ({
//       id: String(item.categoryKey),
//       name: item.categoryName,
//     }));
//   } catch (error) {
//     console.error("Category API failed:", error);
//     return [];
//   }
// };

// GetProjectsStatus
export const  GetProjectsStatus = async (): Promise<Category[]> => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}PCBManagement/api/PCBManagement/GetProjectsStatus`,

    );

    console.log('----------GetProjectsStatus----------', res)


    return res?.data;

  } catch (error) {
    console.error("Category API failed:", error);
  }
};


// GetAllProjects
export const GetAllProjects = async () => {
  try {
    const res = await axios.get(
            `${API_BASE_URL}PCBManagement/api/PCBManagement/GetAllProjects`,

    );
    console.log("--------getAllProjects------", res)
    return res?.data;
  } catch (error) {
    console.error("Category API failed:", error);
  }
  
}

// CreateProject
export const  CreateProject = async (payload:any) => {
  try {
    const res = await axios.post(
            `${API_BASE_URL}PCBManagement/api/PCBManagement/CreateProject`, payload

    );
    console.log("-------- CreateProject------", res)
    return res?.data;
  } catch (error) {
    console.error("Category API failed:", error);
  }
  
}

// Update project
 export const   UpdateProject = async (id:string,payload:any) => {
  try {
    const res = await axios.put(
            `${API_BASE_URL}PCBManagement/api/PCBManagement/UpdateProject?id=${id}`,
            payload

    );
    console.log("-------- updateid------", res)
    return res?.data;
  } catch (error) {
    console.error("updateproject API failed:", error);
  }
  
}


// DeleteProject
 export const    DeleteProject = async (id:string) => {
  try {
    const res = await axios.delete(
            `${API_BASE_URL}PCBManagement/api/PCBManagement/DeleteProject?id=${id}`,
            

    );
    console.log("-------- deleted------", res)
    return res?.data;
  } catch (error) {
    console.error("DeletedProject API failed:", error);
  }
  
}




