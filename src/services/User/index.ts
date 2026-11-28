import * as actions from "./actions";

export * from "./actions";

export const userService = {
  getProfile: actions.getProfile,
  getMe: actions.getMe,
  updateProfile: actions.updateProfile,
  deleteProfile: actions.deleteProfile,
  getUsers: actions.getAllUsers,
  getAllUsers: actions.getAllUsers,
  createMember: actions.createMember,
  updateStatus: actions.updateUserStatusById,
  updateUserStatusById: actions.updateUserStatusById,
  assignSubscription: actions.assignSubscription,
  getUserById: actions.getUserById,
  updateUser: actions.updateUserById,
  updateUserById: actions.updateUserById,
  deleteUser: actions.deleteUserById,
  deleteUserById: actions.deleteUserById,
};
