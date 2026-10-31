// Route catalog keys hydrated at boot from backend `GET /api/v1` (`_links` + `data.uiRoutes`)
// so web, mobile, and desktop clients never hardcode backend endpoints or next-page routes.
export type ClientRoute = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  update?: { method: ClientRoute["method"]; path: string };
  list?: boolean;
  serverTimestamp?: boolean;
};

export type UiRouteKey =
  | "root"
  | "login"
  | "register"
  | "forgotPassword"
  | "resetPassword"
  | "loading"
  | "authError"
  | "completeProfile"
  | "accounts"
  | "queue"
  | "student"
  | "officer"
  | "instructor"
  | "admin";

// Hydrated from backend GET /api/v1 (`data.uiRoutes`); fallback keys only until discovery resolves.
export const UI_ROUTES: Record<UiRouteKey, string> = {
  root: "/",
  login: "/login",
  register: "/login/register",
  forgotPassword: "/login/forgot-password",
  resetPassword: "/login/reset-password",
  loading: "/loading",
  authError: "/auth/error",
  completeProfile: "/complete-profile",
  accounts: "/settings/accounts",
  queue: "/queue",
  student: "/student",
  officer: "/officer",
  instructor: "/instructor",
  admin: "/admin",
};

type DiscoveryLink = {
  href?: string;
  method?: ClientRoute["method"];
  update?: { href?: string; method?: ClientRoute["method"] };
};

export function hydrateRoutesFromDiscovery(payload: {
  data?: { uiRoutes?: Record<string, string> };
  _links?: Record<string, DiscoveryLink>;
}): void {
  const links = payload._links;
  if (links) {
    for (const [group, procedures] of Object.entries(ROUTES)) {
      for (const [proc, route] of Object.entries(
        procedures as Record<string, ClientRoute>,
      )) {
        const discovered = links[`${group}.${proc}`];
        if (!discovered?.href) continue;
        route.path = discovered.href;
        if (discovered.method) route.method = discovered.method;
        if (discovered.update?.href && route.update) {
          route.update.path = discovered.update.href;
          if (discovered.update.method) {
            route.update.method = discovered.update.method;
          }
        }
      }
    }
  }
  const uiRoutes = payload.data?.uiRoutes;
  if (uiRoutes) {
    for (const [key, value] of Object.entries(uiRoutes)) {
      if (key in UI_ROUTES && typeof value === "string") {
        UI_ROUTES[key as UiRouteKey] = value;
      }
    }
  }
}

export const ROUTES = {
  presence: {
    touch: { method: "POST", path: "/api/v1/presence", serverTimestamp: true },
    leave: {
      method: "DELETE",
      path: "/api/v1/presence",
      serverTimestamp: true,
    },
  },
  me: {
    // The aggregate launch read — one round trip for the landing surface + backend nextRoute.
    getLaunch: { method: "GET", path: "/api/v1/me/launch" },
    // Backend-owned next-page resolution endpoint.
    getNavigation: { method: "GET", path: "/api/v1/me/navigation" },
  },
  chat: {
    // Streaming AI assistant turn — hydrated from backend GET /api/v1 discovery.
    stream: { method: "POST", path: "/api/v1/chat/stream" },
  },
  options: {
    getSignupOptions: { method: "GET", path: "/api/v1/signup-options" },
  },
  notifications: {
    listMine: { method: "GET", path: "/api/v1/me/notifications", list: true },
  },
  admin: {
    getOverview: { method: "GET", path: "/api/v1/me/overview" },
    listUsers: { method: "GET", path: "/api/v1/users", list: true },
    inviteAccount: { method: "POST", path: "/api/v1/users/invite" },
    promoteAdmin: {
      method: "POST",
      path: "/api/v1/users/:userId/promote-admin",
    },
    reactivateAccount: {
      method: "POST",
      path: "/api/v1/users/:userId/reactivate",
      serverTimestamp: true,
    },
    listAuditLogs: { method: "GET", path: "/api/v1/audit-logs", list: true },
    setRole: { method: "PATCH", path: "/api/v1/users/:userId" },
    setRoleBulk: { method: "PATCH", path: "/api/v1/users" },
    deleteAccounts: { method: "DELETE", path: "/api/v1/users" },
    purgeAccount: { method: "DELETE", path: "/api/v1/users/:userId" },
    listDepartments: { method: "GET", path: "/api/v1/departments", list: true },
    createDepartment: { method: "POST", path: "/api/v1/departments" },
    updateDepartment: { method: "PATCH", path: "/api/v1/departments/:id" },
    setDepartmentYearLevels: {
      method: "PUT",
      path: "/api/v1/departments/:id/year-levels",
    },
    setDepartmentActive: { method: "PATCH", path: "/api/v1/departments/:id" },
    listAdvisers: { method: "GET", path: "/api/v1/advisers", list: true },
    setAdviserDepartments: {
      method: "PATCH",
      path: "/api/v1/advisers/:adviserId",
    },
    listAcademicYears: {
      method: "GET",
      path: "/api/v1/academic-years",
      list: true,
    },
    createAcademicYear: { method: "POST", path: "/api/v1/academic-years" },
    updateAcademicYear: { method: "PATCH", path: "/api/v1/academic-years/:id" },
    deleteAcademicYear: {
      method: "DELETE",
      path: "/api/v1/academic-years/:id",
    },
    getActivationPreview: {
      method: "GET",
      path: "/api/v1/academic-years/:id/activation",
    },
    activateAcademicYear: {
      method: "POST",
      path: "/api/v1/academic-years/:id/activation",
      serverTimestamp: true,
    },
    listRequirementItems: {
      method: "GET",
      path: "/api/v1/requirements",
      list: true,
    },
    createRequirementItem: { method: "POST", path: "/api/v1/requirements" },
    updateRequirementItem: {
      method: "PATCH",
      path: "/api/v1/requirements/:id",
    },
    deleteRequirementItem: {
      method: "DELETE",
      path: "/api/v1/requirements/:id",
    },
    reorderRequirementItem: {
      method: "PUT",
      path: "/api/v1/requirements/order",
    },
    resetPassword: {
      method: "POST",
      path: "/api/v1/users/:userId/password-reset",
    },
    searchUsersForPasswordReset: {
      method: "GET",
      path: "/api/v1/users",
      list: true,
    },
    getChatbotKnowledge: { method: "GET", path: "/api/v1/chatbot-knowledge" },
    updateChatbotKnowledge: {
      method: "PUT",
      path: "/api/v1/chatbot-knowledge",
    },
    getProfilingForm: { method: "GET", path: "/api/v1/profiling-form" },
    createProfilingForm: { method: "POST", path: "/api/v1/profiling-form" },
    deleteProfilingForm: { method: "DELETE", path: "/api/v1/profiling-form" },
    getUserDirectoryReport: {
      method: "GET",
      path: "/api/v1/reports/user-directory",
    },
    searchStudents: { method: "GET", path: "/api/v1/students", list: true },
    getStudentRecord: { method: "GET", path: "/api/v1/students/:id/record" },
    getIntegrations: {
      method: "GET",
      path: "/api/v1/integrations",
      list: true,
    },
    setIntegration: { method: "PATCH", path: "/api/v1/integrations/:key" },
    saveIntegrationCredentials: {
      method: "PUT",
      path: "/api/v1/integrations/:key/credentials",
    },
    resetIntegrationCredentials: {
      method: "DELETE",
      path: "/api/v1/integrations/:key/credentials",
    },
    validateIntegrationCredentials: {
      method: "POST",
      path: "/api/v1/integrations/:key/credentials/validate",
    },
    exportIntegrationCredentials: {
      method: "GET",
      path: "/api/v1/integrations/credentials/export",
    },
    listAuthenticators: {
      method: "GET",
      path: "/api/v1/integrations/authenticators",
    },
    resetAuthenticator: {
      method: "DELETE",
      path: "/api/v1/integrations/authenticators/:userId",
      serverTimestamp: true,
    },
  },
  student: {
    getMySteps: { method: "GET", path: "/api/v1/me/student" },
    applyAssessment: { method: "POST", path: "/api/v1/me/assessment" },
    uploadEvidence: { method: "POST", path: "/api/v1/evidence" },
    submitEvidence: {
      method: "POST",
      path: "/api/v1/me/steps/:code/submission",
    },
    cancelEvidenceSubmission: {
      method: "DELETE",
      path: "/api/v1/me/steps/:code/submission",
    },
    deleteEvidence: { method: "DELETE", path: "/api/v1/evidence/:id" },
    upsertExternalLink: { method: "PUT", path: "/api/v1/me/evidence-link" },
    removeExternalLink: { method: "DELETE", path: "/api/v1/me/evidence-link" },
    joinQueue: { method: "POST", path: "/api/v1/me/queue" },
    getMyQueueStatus: { method: "GET", path: "/api/v1/me/queue" },
    leaveQueue: { method: "DELETE", path: "/api/v1/me/queue" },
    getMyDepartmentQueue: { method: "GET", path: "/api/v1/me/departments" },
    profileStatus: { method: "GET", path: "/api/v1/me/student/profile" },
    resolveQueueShareLink: {
      method: "GET",
      path: "/api/v1/queue-shares/:token",
    },
    getMyRecord: { method: "GET", path: "/api/v1/me/record" },
    saveStudentNumber: { method: "PATCH", path: "/api/v1/me/student" },
    saveEnrollment: { method: "POST", path: "/api/v1/me/enrollments" },
    getMyEnrollments: {
      method: "GET",
      path: "/api/v1/me/enrollments",
      list: true,
    },
  },
  instructor: {
    setAvailability: { method: "PUT", path: "/api/v1/me/availability" },
    heartbeat: { method: "POST", path: "/api/v1/me/availability/heartbeat" },
    getMySchedule: { method: "GET", path: "/api/v1/me/schedule" },
    saveMySchedule: { method: "PUT", path: "/api/v1/me/schedule" },
    getMyCalendar: { method: "GET", path: "/api/v1/me/calendar" },
    connectCalendar: { method: "GET", path: "/api/v1/me/calendar/connect" },
    syncCalendar: { method: "POST", path: "/api/v1/me/calendar/sync" },
    disconnectCalendar: { method: "DELETE", path: "/api/v1/me/calendar" },
    listDepartments: { method: "GET", path: "/api/v1/departments", list: true },
    createDepartment: { method: "POST", path: "/api/v1/departments" },
    updateDepartment: { method: "PATCH", path: "/api/v1/departments/:id" },
    setDepartmentYearLevels: {
      method: "PUT",
      path: "/api/v1/departments/:id/year-levels",
    },
    deleteDepartment: { method: "DELETE", path: "/api/v1/departments/:id" },
    transferDepartment: {
      method: "POST",
      path: "/api/v1/departments/:id/takeover",
    },
    setMyDepartments: { method: "PUT", path: "/api/v1/me/departments" },
    requestDepartmentTransfer: { method: "POST", path: "/api/v1/transfers" },
    listMyTransferRequests: { method: "GET", path: "/api/v1/transfers" },
    respondDepartmentTransfer: {
      method: "PATCH",
      path: "/api/v1/transfers/:id",
      serverTimestamp: true,
    },
    cancelDepartmentTransfer: {
      method: "DELETE",
      path: "/api/v1/transfers/:id",
      serverTimestamp: true,
    },
    getMyQueues: { method: "GET", path: "/api/v1/queues" },
    getEnrolledByDept: {
      method: "GET",
      path: "/api/v1/departments/:id/enrollments",
      list: true,
    },
    removeFromQueue: {
      method: "POST",
      path: "/api/v1/queue-entries/:id/removal",
    },
    undoRemoveFromQueue: {
      method: "POST",
      path: "/api/v1/queue-entries/:id/restoration",
    },
    mintQueueShareLink: { method: "POST", path: "/api/v1/queue-shares" },
    beginServing: { method: "POST", path: "/api/v1/queues/serving" },
    endServing: { method: "DELETE", path: "/api/v1/queues/serving" },
    moveToEnd: { method: "POST", path: "/api/v1/queues/serving/position" },
    completeEnrollment: {
      method: "POST",
      path: "/api/v1/enrollments/:id/completion",
    },
    revertEnrollment: {
      method: "DELETE",
      path: "/api/v1/enrollments/:id/completion",
    },
    bulkRevertEnrollments: {
      method: "DELETE",
      path: "/api/v1/enrollments/completions",
    },
    listStudents: { method: "GET", path: "/api/v1/students", list: true },
    getStudentStats: { method: "GET", path: "/api/v1/reports/roster-stats" },
    getRosterBoard: { method: "GET", path: "/api/v1/students/board" },
    getStudentDetail: { method: "GET", path: "/api/v1/students/:id" },
    remindStudents: { method: "POST", path: "/api/v1/students/reminders" },
    getRosterReport: { method: "GET", path: "/api/v1/reports/roster" },
    searchStudents: { method: "GET", path: "/api/v1/students", list: true },
    getStudentRecord: { method: "GET", path: "/api/v1/students/:id/record" },
  },
  officer: {
    getOverview: { method: "GET", path: "/api/v1/me/overview" },
    getBell: { method: "GET", path: "/api/v1/submissions", list: true },
    listByStep: { method: "GET", path: "/api/v1/submissions", list: true },
    getStepDetail: {
      method: "GET",
      path: "/api/v1/submissions/:verificationId",
    },
    getActiveEditors: {
      method: "GET",
      path: "/api/v1/submissions/:id/active-editors",
    },
    renewActiveEditor: {
      method: "PUT",
      path: "/api/v1/submissions/:id/active-editors",
      serverTimestamp: true,
    },
    verifyStep: {
      method: "POST",
      path: "/api/v1/submissions/:id/verification",
    },
    replyStep: {
      method: "POST",
      path: "/api/v1/submissions/:id/replies",
      serverTimestamp: true,
    },
    revokeStamp: {
      method: "DELETE",
      path: "/api/v1/submissions/:id/verification",
    },
    captureMugshot: { method: "PUT", path: "/api/v1/students/:id/mugshot" },
    getProfilingForm: { method: "GET", path: "/api/v1/profiling-form" },
    createProfilingForm: { method: "POST", path: "/api/v1/profiling-form" },
    deleteProfilingForm: { method: "DELETE", path: "/api/v1/profiling-form" },
    getStamp: { method: "GET", path: "/api/v1/me/stamp" },
    updateStamp: { method: "PATCH", path: "/api/v1/me/stamp" },
    listSocialMediaLinks: {
      method: "GET",
      path: "/api/v1/social-links",
      list: true,
    },
    upsertSocialMediaLink: {
      method: "POST",
      path: "/api/v1/social-links",
      update: { method: "PATCH", path: "/api/v1/social-links/:id" },
    },
    deleteSocialMediaLink: {
      method: "DELETE",
      path: "/api/v1/social-links/:id",
    },
    reorderSocialMediaLinks: {
      method: "PUT",
      path: "/api/v1/social-links/order",
    },
    getStepRegisterReport: {
      method: "GET",
      path: "/api/v1/reports/step-register",
    },
    searchStudents: { method: "GET", path: "/api/v1/students", list: true },
    getStudentRecord: { method: "GET", path: "/api/v1/students/:id/record" },
  },
  storage: {
    mintSession: { method: "POST", path: "/api/v1/storage/session" },
    completeUpload: { method: "POST", path: "/api/v1/storage/complete" },
    deleteUpload: { method: "DELETE", path: "/api/v1/storage/uploads/:id" },
    sessionStatus: { method: "GET", path: "/api/v1/storage/session-status" },
    getContent: { method: "GET", path: "/api/v1/uploads/:id/content" },
    getThumb: { method: "GET", path: "/api/v1/uploads/:id/content?thumb=1" },
  },
};
