export type ProjectStatus = "Active" | "Looking for maintainers" | "Maintenance";
export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type Project = {
  id: string;
  slug: string;
  name: string;
  description: string;
  tags: string[];
  language: string;
  stars: number;
  forks: number;
  contributors: string[];
  maintainers: string[];
  status: ProjectStatus;
  difficulty: Difficulty;
  activityScore: number;
  lastUpdated: string;
  updatedAt: string;
  readme: string;
  imageSrc?: string;
  cardImageSrc?: string;
  techStack: string[];
};

export type Contributor = {
  id: string;
  name: string;
  role: string;
  initials: string;
  recentActivity: string;
};

export type ActivityItem = {
  id: string;
  actor: string;
  action: string;
  target: string;
  timeAgo: string;
  type: "merge" | "issue" | "release" | "comment" | "review";
};

export const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Go: "#00add8",
  Rust: "#dea584",
  JavaScript: "#f1e05a",
  "C++": "#f34b7d",
  SystemVerilog: "#5e4fa2",
  Markdown: "#083fa1",
};

export const contributors: Contributor[] = [
  {
    id: "joonseo-park",
    name: "Joonseo Park",
    role: "Contributor",
    initials: "JP",
    recentActivity: "Active contributor",
  },
  {
    id: "boris-potapov",
    name: "Boris Potapov",
    role: "Contributor",
    initials: "BP",
    recentActivity: "Active contributor",
  },
  {
    id: "daniel-tao-huang",
    name: "Daniel Tao Huang",
    role: "Contributor",
    initials: "DTH",
    recentActivity: "Active contributor",
  },
  {
    id: "robert-saab",
    name: "Robert Saab",
    role: "Contributor",
    initials: "RS",
    recentActivity: "Active contributor",
  },
  {
    id: "yuxuan",
    name: "Yuxuan",
    role: "Contributor",
    initials: "Y",
    recentActivity: "Active contributor",
  },
  {
    id: "joe-dai",
    name: "Joe Dai",
    role: "Contributor",
    initials: "JD",
    recentActivity: "Active contributor",
  },
  {
    id: "edwyn-zhou",
    name: "Edwyn Zhou",
    role: "Contributor",
    initials: "EZ",
    recentActivity: "Active contributor",
  },
  {
    id: "diego-ciudad-real-escalante",
    name: "Diego Ciudad Real Escalante",
    role: "Contributor",
    initials: "DCRE",
    recentActivity: "Active contributor",
  },
  {
    id: "harshit-sohaney",
    name: "Harshit Sohaney",
    role: "Contributor",
    initials: "HS",
    recentActivity: "Active contributor",
  },
  {
    id: "seva-alipov",
    name: "Seva Alipov",
    role: "Contributor",
    initials: "SA",
    recentActivity: "Active contributor",
  },
  {
    id: "loago-zambe",
    name: "Loago Zambe",
    role: "Contributor",
    initials: "LZ",
    recentActivity: "Active contributor",
  },
  {
    id: "julian-poon",
    name: "Julian Poon",
    role: "Contributor",
    initials: "JP",
    recentActivity: "Active contributor",
  },
  {
    id: "abhishek-nimalan",
    name: "Abhishek Nimalan",
    role: "Contributor",
    initials: "AN",
    recentActivity: "Active contributor",
  },
  {
    id: "apurva-agrawal",
    name: "Apurva Agrawal",
    role: "Contributor",
    initials: "AA",
    recentActivity: "Active contributor",
  },
  {
    id: "janice-nahyun-ahn",
    name: "Janice (Nahyun) Ahn",
    role: "Contributor",
    initials: "JNA",
    recentActivity: "Active contributor",
  },
];

export const projects: Project[] = [
  {
    id: "risc-v",
    slug: "risc-v",
    name: "risc-v",
    cardImageSrc:
      "https://raw.githubusercontent.com/UTOSS/risc-v/main/docs/diagrams/block/top.svg",
    description:
      "We are building a RISC-V core with open source tools, targeting both ASIC and FPGA platforms.",
    tags: [
      "hardware",
      "computer architecture",
      "systemverilog",
      "hdl",
      "fpga",
      "asic",
      "openroad",
      "DV",
      "physical design",
      "CI",
    ],
    language: "SystemVerilog",
    stars: 58,
    forks: 9,
    contributors: [
      "joonseo-park",
      "boris-potapov",
      "daniel-tao-huang",
      "robert-saab",
      "joe-dai",
    ],
    maintainers: ["Joonseo Park", "Boris Potapov"],
    status: "Active",
    difficulty: "Advanced",
    activityScore: 95,
    lastUpdated: "2 days ago",
    updatedAt: "2026-03-10",
    readme:
      "# RISC-V CPU\n\nUTOSS's flagship hardware effort is an open source RV32I CPU built in public.\n\n## Current status\n- Functional multi-cycle core\n- FPGA prototype running arithmetic workloads\n- Clean regression flow using open source verification tools\n\n## Next milestones\n- Expand ISA support with bit-manipulation and CSR features\n- Move to a pipelined core\n- Work toward a Fall 2026 tapeout and long-term Linux boot target\n\n## Accomplishments\n- Maintaining both FPGA and ASIC development tracks\n- Preparing the design for real silicon via TinyTapeOut\n- Building and maintaining an in-house UART controller\n\n## Join the team\nJoin the RISC-V team if you want serious digital design, verification, and open hardware development in a collaborative environment. This track is a good fit for students interested in computer architecture, RTL design, FPGA workflows, or ASIC preparation.",
    techStack: ["SystemVerilog", "Verilator", "SVLint", "RISCOF", "FPGA"],
  },
  {
    id: "firefox",
    slug: "firefox",
    name: "firefox",
    description:
      "Firefox contribution track focused on upstream bug fixes, smoke-test workflows, and shipping security-preserving browser features.",
    tags: ["Software", "Browser", "Beginner-friendly"],
    language: "JavaScript",
    stars: 84,
    forks: 16,
    contributors: [
      "edwyn-zhou",
      "diego-ciudad-real-escalante",
      "harshit-sohaney",
      "seva-alipov",
      "loago-zambe",
    ],
    maintainers: ["Edwyn Zhou", "Diego Ciudad Real Escalante"],
    status: "Active",
    difficulty: "Beginner",
    activityScore: 91,
    lastUpdated: "1 day ago",
    updatedAt: "2026-03-11",
    readme:
      "# Firefox\n\nUTOSS contributors work on one of the world's largest open source codebases in collaboration with Mozilla engineers.\n\n## What members do\n- Contribute upstream bug fixes\n- Build and maintain Selenium-based smoke tests\n- Work on security-preserving features such as Copy-Clean-Link\n\n## Skills\nRust, C/C++, Python, unit testing, HTML/CSS, JavaScript, GeckoDriver, CI/CD, Git, YAML\n\n## Why it matters\nMembers gain experience with industry-standard review, testing, and debugging workflows while contributing directly to a production browser.\n\n## Accomplishments\n- 10+ bugs closed\n- 5+ members in DTE Contributors, a volunteer team that works directly with Mozilla employees to resolve bugs\n\n## Join the team\nJoin the Firefox team if you want hands-on experience contributing to a large production browser and learning how real upstream bug fixing works. It is a strong entry point for students interested in open source workflows, testing, and shipping fixes that reach real users.",
    imageSrc: "/firefox.jpg",
    techStack: ["JavaScript", "Selenium", "PyTest", "Mozilla Tooling"],
  },
  {
    id: "devboards",
    slug: "devboards",
    name: "devboards",
    description:
      "Open FPGA development board initiative covering schematic design, component selection, PCB layout, and public hardware documentation.",
    tags: ["Hardware", "PCB", "Open Source"],
    language: "C++",
    stars: 41,
    forks: 7,
    contributors: [
      "julian-poon",
      "abhishek-nimalan",
      "apurva-agrawal",
      "janice-nahyun-ahn",
      "yuxuan",
    ],
    maintainers: ["Julian Poon", "Yuxuan Seah"],
    status: "Active",
    difficulty: "Intermediate",
    activityScore: 82,
    lastUpdated: "4 days ago",
    updatedAt: "2026-03-07",
    readme:
      "# FPGA Development Board\n\nThis hardware track is designing an open FPGA development board that other students and teams can learn from, replicate, and eventually use for RTL prototyping.\n\n## Current work\n- Component and peripheral selection\n- Clocking, power, and voltage planning\n- Schematic capture and early layout work\n\n## Current focus\n- Reviewing the power tree and board architecture\n- Completing schematic capture before layout\n- Documenting decisions so the board can be replicated\n\n## Open source approach\nThe team uses KiCad and plans to publish research notes, schematics, and board documentation as the design matures.\n\n## Accomplishments\n- Board architecture decided and peripherals selected\n- Early schematic review completed, with layout in progress\n\n## Join the team\nJoin the FPGA devboard team if you want practical experience in open hardware, from component selection and schematic capture to PCB layout and board bring-up. Beginners are welcome — the team documents as it goes so new members can pick up the work.",
    techStack: ["KiCad", "PCB Design", "FPGA", "Hardware Bring-up"],
  },
];

export const activities: ActivityItem[] = [
  {
    id: "activity-1",
    actor: "Alice Wong",
    action: "merged PR",
    target: "maple-portal#42",
    timeAgo: "20m ago",
    type: "merge",
  },
  {
    id: "activity-2",
    actor: "Bob Chen",
    action: "opened issue",
    target: "openlab-os#221",
    timeAgo: "1h ago",
    type: "issue",
  },
  {
    id: "activity-3",
    actor: "Sarah Patel",
    action: "commented on",
    target: "utoss-ui-kit#88",
    timeAgo: "2h ago",
    type: "comment",
  },
  {
    id: "activity-4",
    actor: "Mohit Verma",
    action: "tagged release",
    target: "infra-blueprint v1.3",
    timeAgo: "4h ago",
    type: "release",
  },
  {
    id: "activity-5",
    actor: "Lina Alvarez",
    action: "triaged issue",
    target: "good-first-issues#12",
    timeAgo: "6h ago",
    type: "issue",
  },
  {
    id: "activity-6",
    actor: "Andre Novak",
    action: "merged PR",
    target: "openlab-os#310",
    timeAgo: "9h ago",
    type: "merge",
  },
  {
    id: "activity-7",
    actor: "Fatima Noor",
    action: "updated design",
    target: "utoss-ui-kit#104",
    timeAgo: "11h ago",
    type: "comment",
  },
  {
    id: "activity-8",
    actor: "Jay Nguyen",
    action: "opened PR",
    target: "campus-cli#66",
    timeAgo: "13h ago",
    type: "review",
  },
  {
    id: "activity-9",
    actor: "Rachel Kim",
    action: "closed issue",
    target: "signal-lab#55",
    timeAgo: "1d ago",
    type: "issue",
  },
  {
    id: "activity-10",
    actor: "Diego Santos",
    action: "added docs",
    target: "good-first-issues#18",
    timeAgo: "2d ago",
    type: "comment",
  },
  {
    id: "activity-11",
    actor: "Megan Liu",
    action: "reviewed PR",
    target: "utoss-docs#31",
    timeAgo: "3d ago",
    type: "review",
  },
  {
    id: "activity-12",
    actor: "Tom Riley",
    action: "opened issue",
    target: "utoss-ui-kit#112",
    timeAgo: "4d ago",
    type: "issue",
  },
];

export const stats = {
  projects: 3,
  contributors: 126,
  commitsThisMonth: 412,
};

export const tags = [
  "Beginner-friendly",
  "Software",
  "Hardware",
  "Computer Architecture",
  "Browser",
  "PCB",
  "Open Source",
];

export const languages = ["SystemVerilog", "JavaScript", "C++", "Markdown"];



