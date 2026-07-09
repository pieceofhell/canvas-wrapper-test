import type {
  CanvasAppShellData,
  CanvasConversation,
  CanvasConversationDetail,
  CanvasCourse,
  CanvasCourseUser,
  CanvasInboxData,
} from "./canvas";

export const ACCEPTANCE_TEST_CANVAS_API_KEY = "janvas-acceptance-test-key";

type AcceptanceTestConversationStore = {
  conversations: Map<number, CanvasConversationDetail>;
  nextMessageId: number;
};

declare global {
  // eslint-disable-next-line no-var
  var __JANVAS_ACCEPTANCE_TEST_STORE__: AcceptanceTestConversationStore | undefined;
}

const ACCEPTANCE_TEST_API_BASE = "https://acceptance.test.instructure.com/api/v1";

const acceptanceTestProfile = {
  id: 1,
  name: "Henri Student",
  short_name: "Henri",
  primary_email: "henri.student@example.edu",
  avatar_url: "https://api.dicebear.com/9.x/initials/svg?seed=Henri%20Student",
};

const acceptanceTestCourses: CanvasCourse[] = [
  {
    id: 101,
    name: "Software Engineering Studio",
    course_code: "SE-101",
  },
  {
    id: 202,
    name: "Human Computer Interaction",
    course_code: "HCI-202",
  },
];

const acceptanceTestPeopleByCourseId: Record<number, CanvasCourseUser[]> = {
  101: [
    acceptanceTestProfile,
    {
      id: 11,
      name: "Alice Product Owner",
      short_name: "Alice",
      sortable_name: "Product Owner, Alice",
      avatar_url: "https://api.dicebear.com/9.x/initials/svg?seed=Alice%20PO",
    },
    {
      id: 12,
      name: "Bruno QA",
      short_name: "Bruno",
      sortable_name: "QA, Bruno",
      avatar_url: "https://api.dicebear.com/9.x/initials/svg?seed=Bruno%20QA",
    },
  ],
  202: [
    acceptanceTestProfile,
    {
      id: 21,
      name: "Carla UX",
      short_name: "Carla",
      sortable_name: "UX, Carla",
      avatar_url: "https://api.dicebear.com/9.x/initials/svg?seed=Carla%20UX",
    },
  ],
};

const acceptanceTestSeedConversations: CanvasConversationDetail[] = [
  {
    id: 7001,
    subject: "Sprint planning notes",
    workflow_state: "read",
    last_message: "Please review the backlog before tomorrow's meeting.",
    last_message_at: "2026-04-12T13:30:00.000Z",
    message_count: 2,
    context_name: "Software Engineering Studio",
    private: false,
    participants: [
      acceptanceTestProfile,
      acceptanceTestPeopleByCourseId[101][1],
    ],
    messages: [
      {
        id: 81001,
        author_id: 11,
        created_at: "2026-04-12T13:00:00.000Z",
        body: "<p>Can we align the backlog before tomorrow?</p>",
      },
      {
        id: 81002,
        author_id: 1,
        created_at: "2026-04-12T13:30:00.000Z",
        body: "<p>Please review the backlog before tomorrow's meeting.</p>",
      },
    ],
  },
];

function cloneValue<T>(value: T): T {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }

  return JSON.parse(JSON.stringify(value)) as T;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stripHtml(value?: string) {
  return (value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toHtmlMessageBody(value: string) {
  return `<p>${escapeHtml(value).replace(/\n/g, "<br />")}</p>`;
}

function toConversationSummary(detail: CanvasConversationDetail): CanvasConversation {
  const latestMessage = [...(detail.messages ?? [])]
    .sort((left, right) => (Date.parse(left.created_at ?? "") > Date.parse(right.created_at ?? "") ? -1 : 1))[0];

  return {
    id: detail.id,
    subject: detail.subject,
    workflow_state: detail.workflow_state ?? "read",
    last_message: stripHtml(latestMessage?.body ?? detail.last_message),
    last_message_at: latestMessage?.created_at ?? detail.last_message_at,
    message_count: detail.messages?.length ?? detail.message_count,
    context_name: detail.context_name,
    participants: cloneValue(detail.participants ?? []),
    private: detail.private,
    starred: detail.starred,
  };
}

function getAcceptanceTestConversationStore() {
  if (!globalThis.__JANVAS_ACCEPTANCE_TEST_STORE__) {
    const seededConversations = new Map<number, CanvasConversationDetail>(
      acceptanceTestSeedConversations.map((conversation) => [conversation.id, cloneValue(conversation)]),
    );

    globalThis.__JANVAS_ACCEPTANCE_TEST_STORE__ = {
      conversations: seededConversations,
      nextMessageId: 90000,
    };
  }

  return globalThis.__JANVAS_ACCEPTANCE_TEST_STORE__;
}

function getCourseById(courseId: number) {
  return acceptanceTestCourses.find((course) => course.id === courseId) ?? null;
}

function getParticipantsForCourse(courseId: number, recipientIds: number[]) {
  const people = acceptanceTestPeopleByCourseId[courseId] ?? [];
  const recipients = people.filter((person) => recipientIds.includes(person.id) && person.id !== acceptanceTestProfile.id);

  return [
    cloneValue(acceptanceTestProfile),
    ...cloneValue(recipients),
  ];
}

function getNextConversationId(store: AcceptanceTestConversationStore) {
  return Math.max(...store.conversations.keys(), 7000) + 1;
}

export function isAcceptanceTestCanvasApiKey(apiKey?: string | null) {
  return apiKey?.trim() === ACCEPTANCE_TEST_CANVAS_API_KEY || process.env.JANVAS_ACCEPTANCE_TEST_MODE === "1";
}

export function getAcceptanceTestAppShellData(): CanvasAppShellData {
  return {
    apiBase: ACCEPTANCE_TEST_API_BASE,
    profile: cloneValue(acceptanceTestProfile),
    courses: cloneValue(acceptanceTestCourses),
  };
}

export function getAcceptanceTestCoursePeople(courseId: number): CanvasCourseUser[] {
  return cloneValue(acceptanceTestPeopleByCourseId[courseId] ?? []);
}

export function getAcceptanceTestInboxData(): CanvasInboxData {
  const store = getAcceptanceTestConversationStore();
  const conversations = [...store.conversations.values()]
    .map((conversation) => toConversationSummary(conversation))
    .sort((left, right) => {
      const leftTime = Date.parse(left.last_message_at ?? "");
      const rightTime = Date.parse(right.last_message_at ?? "");
      return rightTime - leftTime;
    });

  return {
    conversations,
  };
}

export function getAcceptanceTestConversationData(conversationId: number): CanvasConversationDetail {
  const conversation = getAcceptanceTestConversationStore().conversations.get(conversationId);

  if (!conversation) {
    throw new Error(`Acceptance-test conversation ${conversationId} was not found.`);
  }

  return cloneValue(conversation);
}

export function createAcceptanceTestConversation(options: {
  body: string;
  courseId: number;
  groupConversation: boolean;
  recipientIds: number[];
  subject: string;
}): CanvasConversation | null {
  if (!options.groupConversation) {
    return null;
  }

  const course = getCourseById(options.courseId);

  if (!course) {
    throw new Error(`Acceptance-test course ${options.courseId} was not found.`);
  }

  const participants = getParticipantsForCourse(options.courseId, options.recipientIds);

  if (participants.length <= 1) {
    throw new Error("Acceptance-test conversation needs at least one recipient.");
  }

  const store = getAcceptanceTestConversationStore();
  const createdAt = new Date().toISOString();
  const conversationId = getNextConversationId(store);

  const conversation: CanvasConversationDetail = {
    id: conversationId,
    subject: options.subject,
    workflow_state: "read",
    last_message: options.body,
    last_message_at: createdAt,
    message_count: 1,
    context_name: course.name,
    private: false,
    participants,
    messages: [
      {
        id: store.nextMessageId++,
        author_id: acceptanceTestProfile.id,
        created_at: createdAt,
        body: toHtmlMessageBody(options.body),
      },
    ],
  };

  store.conversations.set(conversationId, conversation);

  return toConversationSummary(conversation);
}

export function addAcceptanceTestConversationMessage(conversationId: number, body: string): CanvasConversationDetail {
  const store = getAcceptanceTestConversationStore();
  const currentConversation = store.conversations.get(conversationId);

  if (!currentConversation) {
    throw new Error(`Acceptance-test conversation ${conversationId} was not found.`);
  }

  const createdAt = new Date().toISOString();
  const updatedConversation: CanvasConversationDetail = {
    ...cloneValue(currentConversation),
    last_message: body,
    last_message_at: createdAt,
    message_count: (currentConversation.messages?.length ?? 0) + 1,
    messages: [
      ...(currentConversation.messages ?? []),
      {
        id: store.nextMessageId++,
        author_id: acceptanceTestProfile.id,
        created_at: createdAt,
        body: toHtmlMessageBody(body),
      },
    ],
  };

  store.conversations.set(conversationId, updatedConversation);

  return cloneValue(updatedConversation);
}
