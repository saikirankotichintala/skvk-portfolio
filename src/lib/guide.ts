import { github, projects } from "./content";
export const studio = {
  botName: "Rink’s",
  name: "Saikiran Kotichintala",
  email: "saikirankotichintala@gmail.com",
  github,
  greeting:
    "Hi, I’m Rink’s, Saikiran’s automated portfolio guide. What are you trying to build? I can show you relevant work or help sketch out a project.",
  starters: [
    "Explore projects",
    "Discuss my idea",
    "Contact Saikiran",
    "Show me the code",
  ],
  services: [
    "Inventory tools and workflow automation",
    "Python APIs with FastAPI and Flask",
    "QR-connected web applications",
    "Interactive data dashboards",
  ],
  experience:
    "Project Team Member at Amarswarup Foundation, January–April 2026. Artisan profiles, QR access, supply-chain analysis, and Groq/Llama 3 storytelling.",
};
export type Topic = "pharmacy" | "artisan" | "tokenizer" | "flights";
export type Brief = {
  goal: string;
  users: string;
  workflow: string;
  outcome: string;
};
export type Action = { label: string; href?: string; intent?: string };
export type Message = {
  role: "user" | "guide";
  text: string;
  actions?: Action[];
};
export type GuideState = {
  messages: Message[];
  brief: Brief;
  intake: boolean;
  field: keyof Brief | null;
  topic: Topic | null;
  phase: "idle" | "wave" | "notebook" | "point";
};
export const emptyBrief: Brief = {
  goal: "",
  users: "",
  workflow: "",
  outcome: "",
};
export const initialGuide: GuideState = {
  messages: [{ role: "guide", text: studio.greeting }],
  brief: emptyBrief,
  intake: false,
  field: null,
  topic: null,
  phase: "idle",
};
const questions: Record<keyof Brief, string> = {
  goal: "What would you like to build or improve?",
  users: "Who will use it?",
  workflow: "How do you handle this work today?",
  outcome: "What should be easier when the project is finished?",
};
export function briefText(brief: Brief) {
  return `Project goal: ${brief.goal || "To discuss"}\nIntended users: ${brief.users || "To discuss"}\nCurrent workflow: ${brief.workflow || "To discuss"}\nDesired outcome: ${brief.outcome || "To discuss"}`;
}
export function detectTopic(text: string): Topic | null {
  if (/token|bpe|encod|decod/.test(text)) return "tokenizer";
  if (
    /inventory|expir|stock|shop|pharma|excel|spreadsheet|reorder|fastapi|\bapi\b|backend/.test(
      text,
    )
  )
    return "pharmacy";
  if (/artisan|qr|scan|tag|craft/.test(text)) return "artisan";
  if (/flight|dashboard|chart|data|predict|analyt/.test(text)) return "flights";
  return null;
}
function projectActions(topic: Topic): Action[] {
  const project = projects.find((p) => p.slug === topic)!;
  return [
    {
      label:
        topic === "pharmacy"
          ? "Try inventory demo"
          : topic === "tokenizer"
            ? "Try tokenizer"
            : topic === "artisan"
              ? "Open artisan demo"
              : "View dashboard case study",
      href: `/work/${topic}#demo`,
    },
    { label: "Source code ↗", href: `${github}/${project.repo}` },
  ];
}
export function respond(
  state: GuideState,
  raw: string,
  context: Topic | null = null,
): GuideState {
  const input = raw.trim().slice(0, 1600);
  if (!input) return state;
  const text = input.toLowerCase();
  const topic = detectTopic(text) || state.topic || context;
  let next: GuideState = {
    ...state,
    brief: { ...state.brief },
    topic,
    messages: [...state.messages, { role: "user", text: input }],
    phase: "notebook",
  };
  const answer = (
    reply: string,
    actions?: Action[],
    phase: GuideState["phase"] = "point",
  ) => ({
    ...next,
    phase,
    messages: [
      ...next.messages,
      { role: "guide" as const, text: reply, actions },
    ],
  });
  if (/^explore projects$/.test(text))
    return answer(
      "Choose a project to explore its demo, case study, or source.",
      projects.map((project) => ({
        label: project.name,
        href: `/work/${project.slug}`,
      })),
      "idle",
    );
  // Direct developer requests always take precedence over lead intake.
  if (/code|repo|github|source/.test(text)) {
    if (topic)
      return answer(
        `Here’s Saikiran’s ${projects.find((p) => p.slug === topic)!.name} repository. You can explore the implementation directly or try the local demo.`,
        projectActions(topic).reverse(),
      );
    return answer(
      "Each project has its own source and setup notes. Which project would you like to explore?",
      [{ label: "View selected work", href: "/#work" }],
    );
  }
  if (
    (!state.intake || text === "contact saikiran") &&
    /email sai|email contact|contact (sai|you|please|details|information)|talk to sai|talk to saikiran|email address|^email(?: please)?$/.test(
      text,
    )
  )
    return answer(
      "You can email Saikiran directly. If you prefer, I can help prepare a short project brief first. Nothing is sent without your review.",
      [
        { label: "Email Saikiran", href: `mailto:${studio.email}` },
        { label: "Draft a brief", intent: "Draft a brief" },
      ],
      "notebook",
    );
  if (
    /price|pricing|cost|rate|budget|availab|deadline|deliver by|guarantee/.test(
      text,
    )
  )
    return answer(
      "Saikiran needs to confirm pricing, availability, and delivery dates himself. I can help you describe the scope first, so he has something concrete to review.",
      [
        { label: "Draft a brief", intent: "Draft a brief" },
        { label: "Email Saikiran", href: `mailto:${studio.email}` },
      ],
      "notebook",
    );
  if (/what can|services|skills|capabil/.test(text))
    return answer(
      "Saikiran builds inventory tools, Python APIs, QR-connected web apps, and data dashboards. His projects show the working software and the decisions behind it. What are you trying to improve?",
      [
        { label: "Inventory workflow", href: "/work/pharmacy#demo" },
        { label: "I have a project idea", intent: "I have a project idea" },
      ],
    );
  if (/demo|try|show me/.test(text))
    return answer(
      topic
        ? "Here’s a working local demo related to this project. No account or API key is needed."
        : "Start with the inventory simulation, or step through the tokenizer. Both run here in your browser.",
      topic
        ? projectActions(topic)
        : [
            { label: "Try inventory demo", href: "/work/pharmacy#demo" },
            { label: "Try tokenizer", href: "/work/tokenizer#demo" },
          ],
    );
  if (/experience|foundation|education|university/.test(text))
    return answer(
      `${studio.experience} Saikiran studies Computer Science with AI & Data Science at Ramdeobaba University, Nagpur, with expected graduation in May 2028.`,
      [{ label: "Artisan project", href: "/work/artisan" }],
    );
  if (/draft|brief|project idea|discuss my idea|continue my/.test(text)) {
    next.intake = true;
    const field = (Object.keys(questions) as (keyof Brief)[]).find(
      (key) => !next.brief[key],
    );
    next.field = field || null;
    return answer(
      field
        ? questions[field]
        : "Your draft is ready below. Edit anything, then copy it or review it in your email app before sending.",
      undefined,
      "notebook",
    );
  }
  if (state.intake && state.field) {
    next.brief[state.field] = input;
    const field = (Object.keys(questions) as (keyof Brief)[]).find(
      (key) => !next.brief[key],
    );
    next.field = field || null;
    next.intake = Boolean(field);
    return answer(
      field
        ? questions[field]
        : "Your project brief is ready below. Review and edit it before copying or opening an email to Saikiran. Scope and commitments still need his confirmation.",
      undefined,
      "notebook",
    );
  }
  if (topic === "pharmacy") {
    next.brief.goal = input;
    next.brief.workflow = /excel|spreadsheet|manual|by hand/.test(text)
      ? input
      : next.brief.workflow;
    return answer(
      /\bapi\b|backend|fastapi/.test(text)
        ? "Saikiran has built Python APIs with FastAPI and Flask. His pharmacy project uses FastAPI with PostgreSQL. What does your app need to send, retrieve, or update?"
        : "Saikiran built a tool that tracks stock by batch and flags upcoming expiries. Try the inventory demo here. For your workflow, would it help more to see what expires next or know what to reorder?",
      [
        ...projectActions("pharmacy").slice(0, 1),
        { label: "Draft a brief", intent: "Draft a brief" },
      ],
    );
  }
  if (topic === "artisan") {
    next.brief.goal = input;
    return answer(
      "Saikiran worked on a platform connecting QR tags to artisan profiles. The sample flow shows how a physical object can open a digital story. What information should your customers see after scanning?",
      [
        ...projectActions("artisan").slice(0, 1),
        { label: "Draft a brief", intent: "Draft a brief" },
      ],
    );
  }
  if (topic === "flights") {
    next.brief.goal = input;
    return answer(
      "Saikiran has built interactive dashboards and compared regression models for flight prices. What data do you have, and what decision should the dashboard help someone make?",
      [
        ...projectActions("flights").slice(0, 1),
        { label: "Draft a brief", intent: "Draft a brief" },
      ],
    );
  }
  if (topic === "tokenizer")
    return answer(
      "Saikiran implemented a BPE tokenizer from scratch. You can follow real merge rules in the local playground or inspect the Python source.",
      projectActions("tokenizer"),
    );
  return answer(
    "I don’t have enough verified information to answer that yet. I can help outline a software project, show relevant work, or put you in touch with Saikiran.",
    [
      { label: "Draft a brief", intent: "Draft a brief" },
      { label: "Email Saikiran", href: `mailto:${studio.email}` },
    ],
    "notebook",
  );
}

/** Retire the old generic code shortcuts even in an existing conversation. */
export function cleanChatShortcuts(message: Message): Message {
  if (message.role !== "guide" || !message.actions) return message;
  const actions = message.actions.filter(
    (action) =>
      !["GitHub profile ↗", "Tokenizer code ↗"].includes(action.label),
  );
  return actions.length === message.actions.length
    ? message
    : {
        ...message,
        actions: actions.length
          ? actions
          : [{ label: "View selected work", href: "/#work" }],
      };
}
