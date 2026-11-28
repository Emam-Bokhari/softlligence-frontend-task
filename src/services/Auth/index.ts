import * as actions from "./actions";

export * from "./actions";

export const authService = {
  signup: actions.registerUser,
  registerUser: actions.registerUser,
  signupUser: actions.registerUser,
  login: actions.loginUser,
  loginUser: actions.loginUser,
  getCurrentUser: actions.getCurrentUser,
  logoutFromCookie: actions.logoutFromCookie,
  verifyEmail: actions.verifyEmail,
  resendOtp: actions.resendOtp,
  forgetPassword: actions.forgetPassword,
  resetPassword: actions.resetPassword,
  changePassword: actions.changePassword,
  deleteAccount: actions.deleteAccount,
};
