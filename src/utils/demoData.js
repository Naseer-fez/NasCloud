export const DEFAULT_DEMO_TREE = [
  {
    name: 'Thank',
    type: 'folder',
    path: 'Thank',
    modified: new Date(Date.now() - 3600000 * 2).toISOString(),
    children: [
      {
        name: 'Letter_of_Gratitude.pdf',
        type: 'file',
        path: 'Thank/Letter_of_Gratitude.pdf',
        size: 1420000,
        modified: new Date(Date.now() - 3600000 * 24).toISOString(),
      },
      {
        name: 'Team_Appreciation.svg',
        type: 'file',
        path: 'Thank/Team_Appreciation.svg',
        size: 320000,
        modified: new Date(Date.now() - 3600000 * 18).toISOString(),
      },
    ],
  },
  {
    name: 'You',
    type: 'folder',
    path: 'You',
    modified: new Date(Date.now() - 3600000 * 3).toISOString(),
    children: [
      {
        name: 'User_Welcome_Guide.md',
        type: 'file',
        path: 'You/User_Welcome_Guide.md',
        size: 12400,
        modified: new Date(Date.now() - 3600000 * 12).toISOString(),
      },
      {
        name: 'Personal_Setup.pdf',
        type: 'file',
        path: 'You/Personal_Setup.pdf',
        size: 2150000,
        modified: new Date(Date.now() - 3600000 * 48).toISOString(),
      },
    ],
  },
  {
    name: 'For',
    type: 'folder',
    path: 'For',
    modified: new Date(Date.now() - 3600000 * 4).toISOString(),
    children: [
      {
        name: 'Celebration_Soundtrack.mp3',
        type: 'file',
        path: 'For/Celebration_Soundtrack.mp3',
        size: 14200000,
        modified: new Date(Date.now() - 3600000 * 72).toISOString(),
      },
    ],
  },
  {
    name: 'Using',
    type: 'folder',
    path: 'Using',
    modified: new Date(Date.now() - 3600000 * 5).toISOString(),
    children: [
      {
        name: 'Quick_Start_Manual.pdf',
        type: 'file',
        path: 'Using/Quick_Start_Manual.pdf',
        size: 1840000,
        modified: new Date(Date.now() - 3600000 * 14).toISOString(),
      },
    ],
  },
  {
    name: 'NasCloud',
    type: 'folder',
    path: 'NasCloud',
    modified: new Date(Date.now() - 3600000 * 6).toISOString(),
    children: [
      {
        name: 'System_Architecture.svg',
        type: 'file',
        path: 'NasCloud/System_Architecture.svg',
        size: 450000,
        modified: new Date(Date.now() - 3600000 * 4).toISOString(),
      },
      {
        name: 'Project_Roadmap.md',
        type: 'file',
        path: 'NasCloud/Project_Roadmap.md',
        size: 9800,
        modified: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
    ],
  },
  {
    name: 'Vault_Wireframes.png',
    type: 'file',
    path: 'Vault_Wireframes.png',
    size: 2580000,
    modified: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    name: 'Design_System_Spec.pdf',
    type: 'file',
    path: 'Design_System_Spec.pdf',
    size: 1840000,
    modified: new Date(Date.now() - 3600000 * 14).toISOString(),
  },
  {
    name: 'Hand_Drawn_Icons.svg',
    type: 'file',
    path: 'Hand_Drawn_Icons.svg',
    size: 450000,
    modified: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    name: 'Project_Roadmap.md',
    type: 'file',
    path: 'Project_Roadmap.md',
    size: 9800,
    modified: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    name: 'Acoustic_Soundtrack.mp3',
    type: 'file',
    path: 'Acoustic_Soundtrack.mp3',
    size: 8900000,
    modified: new Date(Date.now() - 3600000 * 20).toISOString(),
  },
  {
    name: 'Demo_Walkthrough.mp4',
    type: 'file',
    path: 'Demo_Walkthrough.mp4',
    size: 34200000,
    modified: new Date(Date.now() - 3600000 * 30).toISOString(),
  },
  {
    name: 'Branding_Assets.zip',
    type: 'file',
    path: 'Branding_Assets.zip',
    size: 15600000,
    modified: new Date(Date.now() - 3600000 * 60).toISOString(),
  },
];

export const DEFAULT_DEMO_TRASH = [
  {
    name: 'Old_Draft_Notes.txt',
    path: 'Old_Draft_Notes.txt',
    type: 'file',
    originalPath: 'Old_Draft_Notes.txt',
    size: 3400,
    modified: new Date(Date.now() - 3600000 * 120).toISOString(),
  },
  {
    name: 'Unused_Texture.png',
    path: 'Unused_Texture.png',
    type: 'file',
    originalPath: 'Unused_Texture.png',
    size: 1100000,
    modified: new Date(Date.now() - 3600000 * 96).toISOString(),
  },
  {
    name: 'Scratchpad.md',
    path: 'Scratchpad.md',
    type: 'file',
    originalPath: 'Scratchpad.md',
    size: 5120,
    modified: new Date(Date.now() - 3600000 * 80).toISOString(),
  },
];

const DEMO_STORAGE_KEY = 'nascloud_demo_structure_v1';
const DEMO_TRASH_KEY = 'nascloud_demo_trash_v1';

export function getDemoTree() {
  try {
    const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_DEMO_TREE));
}

export function saveDemoTree(tree) {
  try {
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(tree));
  } catch {}
}

export function resetDemoTree() {
  try {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
    sessionStorage.removeItem(DEMO_TRASH_KEY);
  } catch {}
}

export function getDemoTrash() {
  try {
    const raw = sessionStorage.getItem(DEMO_TRASH_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return JSON.parse(JSON.stringify(DEFAULT_DEMO_TRASH));
}

export function saveDemoTrash(items) {
  try {
    sessionStorage.setItem(DEMO_TRASH_KEY, JSON.stringify(items));
  } catch {}
}
