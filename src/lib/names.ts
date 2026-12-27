// Short names and chat questions for each project, keyed by the last part of its source link.
// A project that is not listed here still works: its name comes from its title.

type ProjectWords = {
    id: string;
    name: string;
    // The question that opens the project's chat.
    ask: string;
    // Questions offered under the answer. One is shown only if the search can answer it.
    next: string[];
};

export const PROJECT_WORDS: Record<string, ProjectWords> = {
    pointwise: {
        id: "pointwise",
        name: "Pointwise",
        ask: "What does Pointwise do?",
        next: ["When can you start?", "What security work have you done?"],
    },
    "Kings-final-year-project": {
        id: "seed-vii",
        name: "SEED-VII leakage audit",
        ask: "What was behind a published 71.3% accuracy?",
        next: ["Where did you do your masters?", "Have you published a paper?"],
    },
    "research-intelligence-agent": {
        id: "arxiv-agent",
        name: "ArXiv research agent",
        ask: "How does your ArXiv research agent work?",
        next: ["How does the ticket bot choose seats?", "What did you do at Guard AI?"],
    },
    "chore-manager": {
        id: "chore-manager",
        name: "Chore Manager",
        ask: "How did you connect Claude to a household’s chores?",
        next: ["Do you know PyTorch?", "Do you have any Anthropic certifications?"],
    },
    "Doomsday-Agent": {
        id: "doomsday-agent",
        name: "Doomsday Agent",
        ask: "How did you reach checkout with 8 seats in 7.6 seconds?",
        next: ["What internships have you done?", "Are you open to roles in the UK?"],
    },
};

// Questions for everything that is not a project.
export const PAGE_WORDS = {
    about: {
        name: "About me",
        ask: "Tell me about yourself.",
        next: ["What did you study?", "How does your research agent check its own drafts?"],
    },
    experience: {
        name: "Experience",
        ask: "Where have you worked and studied?",
        next: ["Have you used A100 GPUs?", "Do you know SQL?"],
    },
    skills: {
        name: "Skills",
        ask: "What do you work with?",
        next: ["How did you secure the MCP endpoint?", "How do you monitor models in production?"],
    },
    contact: { name: "Contact", ask: "How do I reach you?", next: [] },
};

// Offered under projects and sections added later, and when a typed question has no answer here.
export const GENERAL_QUESTIONS = ["When can you start?", "What did you study?", "What internships have you done?"];

// The three projects suggested on the chat's home screen, in order.
export const HOME_PROJECTS = ["seed-vii", "doomsday-agent", "pointwise"];
