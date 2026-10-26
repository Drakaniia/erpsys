export type ApiLinkEntry = {
  href: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  update?: {
    href: string;
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  };
  list?: boolean;
  serverTimestamp?: boolean;
};

export const API_LINKS = {
  self: { href: "/api/v1", method: "GET" },
  health: { href: "/api/v1/health", method: "GET" },
  "chat.stream": { href: "/api/v1/chat/stream", method: "POST" },
  "auth.signInSocial": {
    href: "/api/v1/auth/sign-in/social",
    method: "POST",
  },
  "auth.getSession": { href: "/api/v1/auth/get-session", method: "GET" },
  "auth.signOut": { href: "/api/v1/auth/sign-out", method: "POST" },
  "auth.requestPasswordReset": {
    href: "/api/v1/auth/request-password-reset",
    method: "POST",
  },
  "auth.resetPassword": {
    href: "/api/v1/auth/reset-password",
    method: "POST",
  },
  "presence.touch": {
    href: "/api/v1/presence",
    method: "POST",
    serverTimestamp: true,
  },
  "presence.leave": {
    href: "/api/v1/presence",
    method: "DELETE",
    serverTimestamp: true,
  },
  "me.getLaunch": { href: "/api/v1/me/launch", method: "GET" },
  "me.getNavigation": { href: "/api/v1/me/navigation", method: "GET" },
  "options.getSignupOptions": {
    href: "/api/v1/signup-options",
    method: "GET",
  },
  "notifications.listMine": {
    href: "/api/v1/me/notifications",
    method: "GET",
    list: true,
  },
  "admin.getOverview": { href: "/api/v1/me/overview", method: "GET" },
  "admin.listUsers": { href: "/api/v1/users", method: "GET", list: true },
  "admin.inviteAccount": { href: "/api/v1/users/invite", method: "POST" },
  "admin.promoteAdmin": {
    href: "/api/v1/users/:userId/promote-admin",
    method: "POST",
  },
  "admin.reactivateAccount": {
    href: "/api/v1/users/:userId/reactivate",
    method: "POST",
    serverTimestamp: true,
  },
  "admin.listAuditLogs": {
    href: "/api/v1/audit-logs",
    method: "GET",
    list: true,
  },
  "admin.setRole": { href: "/api/v1/users/:userId", method: "PATCH" },
  "admin.setRoleBulk": { href: "/api/v1/users", method: "PATCH" },
  "admin.deleteAccounts": { href: "/api/v1/users", method: "DELETE" },
  "admin.purgeAccount": { href: "/api/v1/users/:userId", method: "DELETE" },
  "admin.listDepartments": {
    href: "/api/v1/departments",
    method: "GET",
    list: true,
  },
  "admin.createDepartment": { href: "/api/v1/departments", method: "POST" },
  "admin.updateDepartment": {
    href: "/api/v1/departments/:id",
    method: "PATCH",
  },
  "admin.setDepartmentYearLevels": {
    href: "/api/v1/departments/:id/year-levels",
    method: "PUT",
  },
  "admin.setDepartmentActive": {
    href: "/api/v1/departments/:id",
    method: "PATCH",
  },
  "admin.listAdvisers": {
    href: "/api/v1/advisers",
    method: "GET",
    list: true,
  },
  "admin.setAdviserDepartments": {
    href: "/api/v1/advisers/:adviserId",
    method: "PATCH",
  },
  "admin.listAcademicYears": {
    href: "/api/v1/academic-years",
    method: "GET",
    list: true,
  },
  "admin.createAcademicYear": {
    href: "/api/v1/academic-years",
    method: "POST",
  },
  "admin.updateAcademicYear": {
    href: "/api/v1/academic-years/:id",
    method: "PATCH",
  },
  "admin.deleteAcademicYear": {
    href: "/api/v1/academic-years/:id",
    method: "DELETE",
  },
  "admin.getActivationPreview": {
    href: "/api/v1/academic-years/:id/activation",
    method: "GET",
  },
  "admin.activateAcademicYear": {
    href: "/api/v1/academic-years/:id/activation",
    method: "POST",
    serverTimestamp: true,
  },
  "admin.listRequirementItems": {
    href: "/api/v1/requirements",
    method: "GET",
    list: true,
  },
  "admin.createRequirementItem": {
    href: "/api/v1/requirements",
    method: "POST",
  },
  "admin.updateRequirementItem": {
    href: "/api/v1/requirements/:id",
    method: "PATCH",
  },
  "admin.deleteRequirementItem": {
    href: "/api/v1/requirements/:id",
    method: "DELETE",
  },
  "admin.reorderRequirementItem": {
    href: "/api/v1/requirements/order",
    method: "PUT",
  },
  "admin.resetPassword": {
    href: "/api/v1/users/:userId/password-reset",
    method: "POST",
  },
  "admin.searchUsersForPasswordReset": {
    href: "/api/v1/users",
    method: "GET",
    list: true,
  },
  "admin.getChatbotKnowledge": {
    href: "/api/v1/chatbot-knowledge",
    method: "GET",
  },
  "admin.updateChatbotKnowledge": {
    href: "/api/v1/chatbot-knowledge",
    method: "PUT",
  },
  "admin.getProfilingForm": {
    href: "/api/v1/profiling-form",
    method: "GET",
  },
  "admin.createProfilingForm": {
    href: "/api/v1/profiling-form",
    method: "POST",
  },
  "admin.deleteProfilingForm": {
    href: "/api/v1/profiling-form",
    method: "DELETE",
  },
  "admin.getUserDirectoryReport": {
    href: "/api/v1/reports/user-directory",
    method: "GET",
  },
  "admin.searchStudents": {
    href: "/api/v1/students",
    method: "GET",
    list: true,
  },
  "admin.getStudentRecord": {
    href: "/api/v1/students/:id/record",
    method: "GET",
  },
  "admin.getIntegrations": {
    href: "/api/v1/integrations",
    method: "GET",
    list: true,
  },
  "admin.setIntegration": {
    href: "/api/v1/integrations/:key",
    method: "PATCH",
  },
  "admin.saveIntegrationCredentials": {
    href: "/api/v1/integrations/:key/credentials",
    method: "PUT",
  },
  "admin.resetIntegrationCredentials": {
    href: "/api/v1/integrations/:key/credentials",
    method: "DELETE",
  },
  "admin.validateIntegrationCredentials": {
    href: "/api/v1/integrations/:key/credentials/validate",
    method: "POST",
  },
  "admin.exportIntegrationCredentials": {
    href: "/api/v1/integrations/credentials/export",
    method: "GET",
  },
  "admin.listAuthenticators": {
    href: "/api/v1/integrations/authenticators",
    method: "GET",
  },
  "admin.resetAuthenticator": {
    href: "/api/v1/integrations/authenticators/:userId",
    method: "DELETE",
    serverTimestamp: true,
  },
  "student.getMySteps": { href: "/api/v1/me/student", method: "GET" },
  "student.applyAssessment": {
    href: "/api/v1/me/assessment",
    method: "POST",
  },
  "student.uploadEvidence": { href: "/api/v1/evidence", method: "POST" },
  "student.submitEvidence": {
    href: "/api/v1/me/steps/:code/submission",
    method: "POST",
  },
  "student.cancelEvidenceSubmission": {
    href: "/api/v1/me/steps/:code/submission",
    method: "DELETE",
  },
  "student.deleteEvidence": {
    href: "/api/v1/evidence/:id",
    method: "DELETE",
  },
  "student.upsertExternalLink": {
    href: "/api/v1/me/evidence-link",
    method: "PUT",
  },
  "student.removeExternalLink": {
    href: "/api/v1/me/evidence-link",
    method: "DELETE",
  },
  "student.joinQueue": { href: "/api/v1/me/queue", method: "POST" },
  "student.getMyQueueStatus": { href: "/api/v1/me/queue", method: "GET" },
  "student.leaveQueue": { href: "/api/v1/me/queue", method: "DELETE" },
  "student.getMyDepartmentQueue": {
    href: "/api/v1/me/departments",
    method: "GET",
  },
  "student.profileStatus": {
    href: "/api/v1/me/student/profile",
    method: "GET",
  },
  "student.resolveQueueShareLink": {
    href: "/api/v1/queue-shares/:token",
    method: "GET",
  },
  "student.getMyRecord": { href: "/api/v1/me/record", method: "GET" },
  "student.saveStudentNumber": {
    href: "/api/v1/me/student",
    method: "PATCH",
  },
  "student.saveEnrollment": {
    href: "/api/v1/me/enrollments",
    method: "POST",
  },
  "student.getMyEnrollments": {
    href: "/api/v1/me/enrollments",
    method: "GET",
    list: true,
  },
  "instructor.setAvailability": {
    href: "/api/v1/me/availability",
    method: "PUT",
  },
  "instructor.heartbeat": {
    href: "/api/v1/me/availability/heartbeat",
    method: "POST",
  },
  "instructor.getMySchedule": {
    href: "/api/v1/me/schedule",
    method: "GET",
  },
  "instructor.saveMySchedule": {
    href: "/api/v1/me/schedule",
    method: "PUT",
  },
  "instructor.getMyCalendar": {
    href: "/api/v1/me/calendar",
    method: "GET",
  },
  "instructor.connectCalendar": {
    href: "/api/v1/me/calendar/connect",
    method: "GET",
  },
  "instructor.calendarCallback": {
    href: "/api/v1/calendar/callback",
    method: "GET",
  },
  "instructor.syncCalendar": {
    href: "/api/v1/me/calendar/sync",
    method: "POST",
  },
  "instructor.disconnectCalendar": {
    href: "/api/v1/me/calendar",
    method: "DELETE",
  },
  "instructor.listDepartments": {
    href: "/api/v1/departments",
    method: "GET",
    list: true,
  },
  "instructor.createDepartment": {
    href: "/api/v1/departments",
    method: "POST",
  },
  "instructor.updateDepartment": {
    href: "/api/v1/departments/:id",
    method: "PATCH",
  },
  "instructor.setDepartmentYearLevels": {
    href: "/api/v1/departments/:id/year-levels",
    method: "PUT",
  },
  "instructor.deleteDepartment": {
    href: "/api/v1/departments/:id",
    method: "DELETE",
  },
  "instructor.transferDepartment": {
    href: "/api/v1/departments/:id/takeover",
    method: "POST",
  },
  "instructor.setMyDepartments": {
    href: "/api/v1/me/departments",
    method: "PUT",
  },
  "instructor.requestDepartmentTransfer": {
    href: "/api/v1/transfers",
    method: "POST",
  },
  "instructor.listMyTransferRequests": {
    href: "/api/v1/transfers",
    method: "GET",
  },
  "instructor.respondDepartmentTransfer": {
    href: "/api/v1/transfers/:id",
    method: "PATCH",
    serverTimestamp: true,
  },
  "instructor.cancelDepartmentTransfer": {
    href: "/api/v1/transfers/:id",
    method: "DELETE",
    serverTimestamp: true,
  },
  "instructor.getMyQueues": { href: "/api/v1/queues", method: "GET" },
  "instructor.getEnrolledByDept": {
    href: "/api/v1/departments/:id/enrollments",
    method: "GET",
    list: true,
  },
  "instructor.removeFromQueue": {
    href: "/api/v1/queue-entries/:id/removal",
    method: "POST",
  },
  "instructor.undoRemoveFromQueue": {
    href: "/api/v1/queue-entries/:id/restoration",
    method: "POST",
  },
  "instructor.mintQueueShareLink": {
    href: "/api/v1/queue-shares",
    method: "POST",
  },
  "instructor.beginServing": {
    href: "/api/v1/queues/serving",
    method: "POST",
  },
  "instructor.endServing": {
    href: "/api/v1/queues/serving",
    method: "DELETE",
  },
  "instructor.moveToEnd": {
    href: "/api/v1/queues/serving/position",
    method: "POST",
  },
  "instructor.completeEnrollment": {
    href: "/api/v1/enrollments/:id/completion",
    method: "POST",
  },
  "instructor.revertEnrollment": {
    href: "/api/v1/enrollments/:id/completion",
    method: "DELETE",
  },
  "instructor.bulkRevertEnrollments": {
    href: "/api/v1/enrollments/completions",
    method: "DELETE",
  },
  "instructor.listStudents": {
    href: "/api/v1/students",
    method: "GET",
    list: true,
  },
  "instructor.getStudentStats": {
    href: "/api/v1/reports/roster-stats",
    method: "GET",
  },
  "instructor.getRosterBoard": {
    href: "/api/v1/students/board",
    method: "GET",
  },
  "instructor.getStudentDetail": {
    href: "/api/v1/students/:id",
    method: "GET",
  },
  "instructor.remindStudents": {
    href: "/api/v1/students/reminders",
    method: "POST",
  },
  "instructor.getRosterReport": {
    href: "/api/v1/reports/roster",
    method: "GET",
  },
  "instructor.searchStudents": {
    href: "/api/v1/students",
    method: "GET",
    list: true,
  },
  "instructor.getStudentRecord": {
    href: "/api/v1/students/:id/record",
    method: "GET",
  },
  "officer.getOverview": { href: "/api/v1/me/overview", method: "GET" },
  "officer.getBell": {
    href: "/api/v1/submissions",
    method: "GET",
    list: true,
  },
  "officer.listByStep": {
    href: "/api/v1/submissions",
    method: "GET",
    list: true,
  },
  "officer.getStepDetail": {
    href: "/api/v1/submissions/:verificationId",
    method: "GET",
  },
  "officer.getActiveEditors": {
    href: "/api/v1/submissions/:id/active-editors",
    method: "GET",
  },
  "officer.renewActiveEditor": {
    href: "/api/v1/submissions/:id/active-editors",
    method: "PUT",
    serverTimestamp: true,
  },
  "officer.verifyStep": {
    href: "/api/v1/submissions/:id/verification",
    method: "POST",
  },
  "officer.replyStep": {
    href: "/api/v1/submissions/:id/replies",
    method: "POST",
    serverTimestamp: true,
  },
  "officer.revokeStamp": {
    href: "/api/v1/submissions/:id/verification",
    method: "DELETE",
  },
  "officer.captureMugshot": {
    href: "/api/v1/students/:id/mugshot",
    method: "PUT",
  },
  "officer.getProfilingForm": {
    href: "/api/v1/profiling-form",
    method: "GET",
  },
  "officer.createProfilingForm": {
    href: "/api/v1/profiling-form",
    method: "POST",
  },
  "officer.deleteProfilingForm": {
    href: "/api/v1/profiling-form",
    method: "DELETE",
  },
  "officer.getStamp": { href: "/api/v1/me/stamp", method: "GET" },
  "officer.updateStamp": { href: "/api/v1/me/stamp", method: "PATCH" },
  "officer.listSocialMediaLinks": {
    href: "/api/v1/social-links",
    method: "GET",
    list: true,
  },
  "officer.upsertSocialMediaLink": {
    href: "/api/v1/social-links",
    method: "POST",
    update: { href: "/api/v1/social-links/:id", method: "PATCH" },
  },
  "officer.deleteSocialMediaLink": {
    href: "/api/v1/social-links/:id",
    method: "DELETE",
  },
  "officer.reorderSocialMediaLinks": {
    href: "/api/v1/social-links/order",
    method: "PUT",
  },
  "officer.getStepRegisterReport": {
    href: "/api/v1/reports/step-register",
    method: "GET",
  },
  "officer.searchStudents": {
    href: "/api/v1/students",
    method: "GET",
    list: true,
  },
  "officer.getStudentRecord": {
    href: "/api/v1/students/:id/record",
    method: "GET",
  },
  "storage.mintSession": { href: "/api/v1/storage/session", method: "POST" },
  "storage.completeUpload": {
    href: "/api/v1/storage/complete",
    method: "POST",
  },
  "storage.deleteUpload": {
    href: "/api/v1/storage/uploads/:id",
    method: "DELETE",
  },
  "storage.sessionStatus": {
    href: "/api/v1/storage/session-status",
    method: "GET",
  },
  "storage.getContent": {
    href: "/api/v1/uploads/:id/content",
    method: "GET",
  },
  "storage.getThumb": {
    href: "/api/v1/uploads/:id/content?thumb=1",
    method: "GET",
  },
} as const satisfies Record<string, ApiLinkEntry>;
