// Global TypeScript interfaces matching backend models & API schema

export enum USER_ROLES {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  TENANT = "tenant",
  USER = "user",
}

export enum GENDER {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}

export enum STATUS {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

export enum PROJECT_STATUS {
  PLANNING = "planning",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  ON_HOLD = "on_hold",
}

export enum SUBSCRIPTION_STATUS {
  ACTIVE = "active",
  INACTIVE = "inactive",
  EXPIRED = "expired",
}

export enum PLAN_DURATION {
  MONTHLY = "monthly",
  YEARLY = "yearly",
}

export interface IPlanFeatures {
  maxUsers: number;
  maxProjects: number;
  canUpdateProgress: boolean;
}

export interface ISubscriptionPlan {
  _id: string;
  name: string;
  description: string;
  price: number;
  duration: PLAN_DURATION;
  features: IPlanFeatures;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: USER_ROLES;
  gender?: GENDER;
  status: STATUS;
  verified: boolean;
  tenantId?: string | { _id: string; name: string; email: string };
  subscriptionPlanId?: string | ISubscriptionPlan;
  subscriptionStatus?: SUBSCRIPTION_STATUS;
  createdAt: string;
  updatedAt?: string;
}

export interface IProject {
  _id: string;
  title: string;
  description?: string;
  status: PROJECT_STATUS;
  progress: number;
  tenantId: string | { _id: string; name: string; email: string };
  assignedUsers: (string | { _id: string; name: string; email: string })[];
  createdAt: string;
  updatedAt?: string;
}

export interface IProjectActivity {
  _id: string;
  projectId: string;
  user?: {
    _id: string;
    name: string;
    email: string;
    role?: string;
  };
  action: string;
  previousProgress?: number;
  newProgress?: number;
  previousStatus?: string;
  newStatus?: string;
  createdAt: string;
}

export interface IUsageQuota {
  used: number;
  max: number;
  remaining: number;
}

export interface IAdminStats {
  totalTenants: number;
  totalUsers: number;
  totalProjects: number;
  activePlansCount: number;
  recentSignups: {
    _id: string;
    name: string;
    email: string;
    role: USER_ROLES | string;
    status: STATUS | string;
    createdAt: string;
  }[];
  projectsByStatus: {
    planning: number;
    in_progress: number;
    completed: number;
    on_hold: number;
  };
}

export interface ITenantActivityItem {
  _id: string;
  type: string;
  action: string;
  title: string;
  message: string;
  status?: string;
  progress?: number;
  timestamp: string;
}

export interface ITenantStats {
  projectCounts: {
    planning: number;
    inProgress: number;
    completed: number;
    onHold: number;
  };
  teamCount: {
    total: number;
    active: number;
    inactive: number;
  };
  recentActivities: ITenantActivityItem[];
}

export interface IUserStats {
  assignedProjectsTotal: number;
  completedProjects: number;
  inProgressProjects: number;
  organizationInfo: {
    name: string;
    planName: string;
  };
}

export interface IPlanUsageMetrics {
  hasActiveSubscription: boolean;
  status: SUBSCRIPTION_STATUS | null;
  message?: string;
  plan: ISubscriptionPlan | null;
  usage: {
    users: IUsageQuota;
    projects: IUsageQuota;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPage: number;
  };
  data: T;
}
