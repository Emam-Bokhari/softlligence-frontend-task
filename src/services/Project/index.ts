import * as actions from "./actions";

export * from "./actions";

export const projectService = {
  createProject: actions.createProject,
  addProject: actions.createProject,
  getProjects: actions.getAllProjects,
  getAllProjects: actions.getAllProjects,
  getProjectById: actions.getProjectById,
  updateProject: actions.updateProjectById,
  updateProjectById: actions.updateProjectById,
  updateProgress: actions.updateProgress,
  deleteProject: actions.deleteProjectById,
  deleteProjectById: actions.deleteProjectById,
  getProjectActivities: actions.getProjectActivities,
};
