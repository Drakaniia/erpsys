import { useScene, accounts } from "./session";
import {
  ago,
  course,
  detail,
  entries,
  overview,
  people,
  record,
  register,
  year,
} from "./records";
import { campusNow } from "./format";
import { chipFor } from "../src/lib/student/steps";
import type { ChatViewMessage } from "../src/lib/chat/use-chat";

// Film-only seekable page-model snapshots synchronized to Lyan's ElevenLabs narration.
// All visible UI is rendered by the real production app pages.
const noop = () => {};
const idle = {
  isPending: false,
  isFetching: false,
  isError: false,
  refetch: noop,
};
const notices = { ...idle, data: { data: [], total: 0 } };
const stamp = {
  stampName: "Lia Cruz",
  verifiedByName: "Lia Cruz",
  verifiedAt: ago(0),
  stampGraphicUrl: null,
  stampSignatureUrl: null,
};

export const EVIDENCE_CONFIG = {};

export function useStudentState() {
  const { frame, studentTab = "progress" } = useScene();
  const isChat = studentTab === "chat";
  // Voiceover sync (Act 2A: 371f):
  // f=170 ("opens Profiling") -> opens ProfilingSheet
  // f=256 ("submits her final requirement online") -> switches to Submitted
  const submitted = frame >= 256;
  const data = record(isChat ? "cleared" : submitted ? "submitted" : "draft");
  const openStepRow = !isChat && frame >= 170 ? data.steps[2] : null;
  return {
    data,
    activeTab: studentTab,
    notificationsQuery: notices,
    stepsQuery: idle,
    verifiedCount: isChat ? 5 : 4,
    progressPercent: isChat ? 500 / 6 : 400 / 6,
    pillScale: 1,
    openStepRow,
    openCode: openStepRow?.code,
    sheetChip: openStepRow ? chipFor(openStepRow) : null,
    closeSheet: noop,
    selectTab: noop,
    openStep: noop,
    toast: noop,
    readyForQueue: isChat,
    allComplete: false,
    queue: null,
    queuePosition: null,
    showNoYear: false,
    rolloverNotice: false,
    showPrompt: false,
    showOnboarding: false,
    successOpen: false,
    setSuccessOpen: noop,
    viewNotification: noop,
  };
}

const AI_QUESTION = "Done step 5, what's next?";
const AI_ANSWER = `You're ready for Step 6 — Enrollment! Here's what happens next:

1. Open the Faculty Queue from your dashboard and join the BSIT department line.
2. Track your live ticket number and check your adviser's posted office hours.
3. When called forward, present your student ID — your adviser validates all 5 digital stamps and confirms your enrollment on the spot.`;

export function useChat() {
  const { frame } = useScene();
  // Voiceover sync (Act 3A: 419f):
  // f=93 ("Built directly into the student portal...") -> clicks question chip
  // f=93..128 -> typing indicator
  // f=128..290 ("powered by Cloudflare Workers AI...") -> live token stream completes right before "instant, SBO-grounded answers"
  const sent = frame >= 93;
  const typingStart = 93;
  const streamStart = 128;
  const streamEnd = 290;

  const messages: ChatViewMessage[] = [];
  if (sent) {
    messages.push({
      id: "m1",
      role: "user",
      text: AI_QUESTION,
      at: campusNow - 30_000,
    });

    if (frame < streamStart) {
      messages.push({
        id: "m2",
        role: "bot",
        text: "",
        at: campusNow - 28_000,
        streaming: true,
        model: "workers-ai",
      });
    } else if (frame < streamEnd) {
      const progress = Math.min(
        1,
        (frame - streamStart) / (streamEnd - streamStart),
      );
      const chars = Math.max(8, Math.floor(progress * AI_ANSWER.length));
      messages.push({
        id: "m2",
        role: "bot",
        text: AI_ANSWER.slice(0, chars),
        at: campusNow - 26_000,
        streaming: true,
        model: "workers-ai",
      });
    } else {
      messages.push({
        id: "m2",
        role: "bot",
        text: AI_ANSWER,
        at: campusNow - 26_000,
        streaming: false,
        model: "workers-ai",
      });
    }
  }

  return {
    messages,
    input: "",
    setInput: noop,
    typing: sent && frame < streamEnd,
    lastFailedQuestion: null,
    showTyping: frame >= typingStart && frame < streamStart,
    showProgress: false,
    sentAt: campusNow,
    send: async () => {},
    retry: noop,
    stop: noop,
  };
}

export function useOfficerState() {
  const { frame } = useScene();
  // Voiceover sync (Act 2B: 352f):
  // f=79 ("Lia reviews Mara's synced form answers") -> opens DetailSheet
  // f=167 ("applies her attributed...") -> opens StampConfirmDialog
  // f=229 ("...digital stamp.") -> stamps Verified
  const verified = frame >= 229;
  return {
    activeTab: "profiling",
    stepMeta: { label: "Profiling" },
    activeStep: "PROFILING",
    yearLabel: "AY 2026–2027 · 1st Semester",
    counts: { PROFILING: verified ? 3 : 4 },
    bellQuery: notices,
    detailId: frame >= 79 ? "review-0" : null,
    selectedId: "review-0",
    listData: register(verified),
    listQuery: idle,
    view: "table",
    sortField: "submittedAt",
    sortDir: "desc",
    pageNum: 1,
    pageSize: 50,
    unreadIds: new Set(frame < 79 ? ["review-0"] : []),
    searchQ: "",
    statusFilter: "ALL",
    evidenceFilter: "ALL",
    rangeFilter: "ALL",
    setGuideOpen: noop,
    openGuide: noop,
    setDetailId: noop,
    handleMarkRead: noop,
    clearNew: noop,
  };
}

export function useDetailSheetState() {
  const { frame } = useScene();
  const verified = frame >= 229;
  return {
    data: detail,
    student: detail.student,
    step: detail.step,
    detailQuery: idle,
    stampQuery: { ...idle, data: {} },
    status: verified ? "VERIFIED" : "SUBMITTED",
    isVerified: verified,
    canStamp: !verified,
    stampOpen: frame >= 167 && !verified,
    revokeOpen: false,
    replyOpen: false,
    lightboxIndex: -1,
    effectiveStamp: verified ? stamp : null,
    sendBackLabel: "Send back",
    dialogStampName: stamp.stampName,
    dateLabel: "Aug 17, 2026",
    verifyMutation: idle,
    replyMutation: idle,
    captureMutation: idle,
    revokeMutation: idle,
    presence: { editors: [], error: false },
    resetLocal: noop,
  };
}

export function useQueueModel() {
  const data = record("cleared");
  return {
    sessionReady: true,
    data,
    readyForQueue: true,
    isQueued: true,
    positionShown: 1,
    queue: {
      status: "WAITING",
      deptOpen: true,
      servesMyLevel: true,
      departmentName: course.name,
      servedByName: accounts.instructor.name,
    },
    myDept: { departmentName: course.name },
    gateShowing: false,
  };
}

export const IDLE_PROMPT_MS = 600000;

export function useInstructorState() {
  const { frame } = useScene();
  // Voiceover sync (Act 2D: 306f):
  // f=57 ("calls her forward in fair order") -> begins serving Mara
  // f=129 ("validates all five digital stamps") -> opens ConfirmEnrollmentDialog
  // f=214 ("confirms official enrollment directly onto the department roster") -> Enrolled tab
  const serving = frame >= 57;
  const enrolled = frame >= 214;
  const servingEntry =
    serving && !enrolled
      ? { ...entries[0], servedById: accounts.instructor.id }
      : null;
  const waiting = entries.slice(serving ? 1 : 0);
  const department = {
    ...course,
    entries: waiting,
    waitingCount: waiting.length,
    servingEntry,
  };
  const completed = [
    {
      enrollmentId: "enrolled-mara",
      studentName: people[0]!.name,
      studentNumber: people[0]!.studentNumber,
      completedAt: ago(0),
      servedByName: accounts.instructor.name,
      yearLevel: "FIRST",
    },
    {
      enrollmentId: "enrolled-iris",
      studentName: people[1]!.name,
      studentNumber: people[1]!.studentNumber,
      completedAt: ago(14),
      servedByName: accounts.instructor.name,
      yearLevel: "SECOND",
    },
  ];
  return {
    activeView: enrolled ? "enrolled" : "queue",
    activeDeptId: course.id,
    notificationItems: [],
    incomingTransferRequests: [],
    transferNotices: [],
    enrolledRange: "today",
    enrolledQ: "",
    queue: {
      hasActiveYear: true,
      queueQuery: idle,
      waitingEntries: waiting,
      refreshQueues: noop,
      setStillThereOpen: noop,
      guideStep: 1,
      guideDontShow: true,
      yearLabel: "2026–2027 · 1st Semester",
      yearBare: year.label,
      semesterLabel: year.semesterLabel,
      departments: [department],
      activeDept: department,
      servingEntry,
      spotlight: waiting[0],
      canServeFirst: !serving,
      selectedId: !serving ? "entry-0" : null,
      autoClosedDepts: [],
      availabilityMutation: idle,
      beginServingMutation: idle,
      removeMutation: idle,
      showValidateDialog: frame >= 129 && !enrolled,
      openGuide: noop,
      setGuideOpen: noop,
      noteActivity: noop,
      lastInteractionAt: { current: Infinity },
    },
    enrolled: {
      enrolledQuery: { ...idle, data: { data: completed, total: completed.length } },
      hasMore: false,
      selectedIds: new Set(),
      enrollMutation: idle,
      revertMutation: idle,
      bulkRevertMutation: idle,
      revertEntry: null,
    },
    respondTransferMutation: idle,
  };
}

export const ADMIN_SHORTCUTS = [];

export function useAdminConsole() {
  const { frame } = useScene();
  // Voiceover sync (Act 2E: 297f):
  // f=216 ("generates clean completion reports in a single click") -> switches to Reports tab
  const reports = frame >= 216;
  return {
    sessionQuery: { ...idle, data: { user: accounts.admin } },
    activeTab: reports ? "reports" : "overview",
    tabTitle: reports ? "Reports" : "Overview",
    overviewQuery: { ...idle, data: overview },
    hasActiveYear: true,
    yearLabel: "AY 2026–2027 · 1st Semester",
    selectTab: noop,
  };
}
