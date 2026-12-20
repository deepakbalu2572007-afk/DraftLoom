import { create } from 'zustand';
import { ColorVariable, Page, SceneNode, ThemeMode } from '../types/scene';
import { uid } from '../utils/geometry';
import { buildShowcaseTemplate, DEFAULT_VARIABLES, TEMPLATES } from '../utils/templates';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
  avatarColor: string;
  plan: 'Free' | 'Professional';
}

export interface FileVersion {
  id: string;
  name: string;
  description: string;
  author: string;
  createdAt: string;
  pages: Page[];
  nodes: Record<string, SceneNode>;
  activePageId: string;
}

export interface DesignFile {
  id: string;
  name: string;
  folder: 'drafts' | 'team';
  teamName?: string;
  starred: boolean;
  trashed: boolean;
  createdAt: string;
  updatedAt: string;
  pages: Page[];
  nodes: Record<string, SceneNode>;
  activePageId: string;
  variables: ColorVariable[];
  versions: FileVersion[];
}

export type AppRoute = 'auth' | 'dashboard' | 'editor';
export type DashboardSection = 'recents' | 'drafts' | 'starred' | 'teams' | 'community' | 'trash';

export interface ToastMessage {
  id: string;
  text: string;
}

const APP_STORAGE_KEY = 'figma_production_app_v1';

const AVATAR_COLORS = ['#0D99FF', '#9747FF', '#14AE5C', '#F24822', '#EC4899', '#F59E0B'];

function seedInitialFiles(): DesignFile[] {
  const now = new Date().toISOString();
  const showcase = buildShowcaseTemplate();
  const saas = TEMPLATES.find((t) => t.id === 'tpl_saas')!.build();
  const ds = TEMPLATES.find((t) => t.id === 'tpl_ds')!.build();

  return [
    {
      id: 'file_showcase',
      name: 'Untitled — UI3 Exploration',
      folder: 'drafts',
      starred: true,
      trashed: false,
      createdAt: now,
      updatedAt: now,
      pages: showcase.pages,
      nodes: showcase.nodes,
      activePageId: showcase.activePageId,
      variables: DEFAULT_VARIABLES,
      versions: [
        {
          id: 'ver_init_1',
          name: 'Initial UI3 Showcase',
          description: 'Created iPhone 16 screen and Desktop Overview Card',
          author: 'Demo Designer',
          createdAt: now,
          pages: JSON.parse(JSON.stringify(showcase.pages)),
          nodes: JSON.parse(JSON.stringify(showcase.nodes)),
          activePageId: showcase.activePageId,
        },
      ],
    },
    {
      id: 'file_saas',
      name: 'SaaS Analytics Dashboard',
      folder: 'team',
      teamName: 'Product Design',
      starred: false,
      trashed: false,
      createdAt: now,
      updatedAt: new Date(Date.now() - 3600_000 * 5).toISOString(),
      pages: saas.pages,
      nodes: saas.nodes,
      activePageId: saas.activePageId,
      variables: DEFAULT_VARIABLES,
      versions: [],
    },
    {
      id: 'file_ds',
      name: 'Design System Starter',
      folder: 'team',
      teamName: 'Design Systems',
      starred: true,
      trashed: false,
      createdAt: now,
      updatedAt: new Date(Date.now() - 3600_000 * 26).toISOString(),
      pages: ds.pages,
      nodes: ds.nodes,
      activePageId: ds.activePageId,
      variables: DEFAULT_VARIABLES,
      versions: [],
    },
  ];
}

function loadAppData() {
  try {
    const raw = localStorage.getItem(APP_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function persistAppData(s: {
  accounts: UserAccount[];
  currentUser: UserAccount | null;
  files: DesignFile[];
  theme: ThemeMode;
}) {
  try {
    localStorage.setItem(
      APP_STORAGE_KEY,
      JSON.stringify({
        accounts: s.accounts,
        currentUser: s.currentUser,
        files: s.files,
        theme: s.theme,
      })
    );
  } catch {
    // ignore quota
  }
}

interface AppState {
  route: AppRoute;
  dashboardSection: DashboardSection;
  theme: ThemeMode;
  accounts: UserAccount[];
  currentUser: UserAccount | null;
  files: DesignFile[];
  activeFileId: string | null;
  accountModalOpen: boolean;
  versionPanelOpen: boolean;
  toasts: ToastMessage[];

  setRoute: (r: AppRoute) => void;
  setDashboardSection: (s: DashboardSection) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setAccountModalOpen: (open: boolean) => void;
  setVersionPanelOpen: (open: boolean) => void;
  showToast: (text: string) => void;

  // Auth
  signIn: (email: string, password: string) => { ok: boolean; error?: string };
  signUp: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  signInDemo: () => void;
  signOut: () => void;
  updateProfile: (patch: Partial<Pick<UserAccount, 'name' | 'email' | 'role' | 'avatarColor' | 'plan'>>) => void;

  // Files
  createFileFromTemplate: (templateId: string, name?: string) => string;
  openFile: (fileId: string) => void;
  syncActiveFileData: (data: {
    name: string;
    pages: Page[];
    nodes: Record<string, SceneNode>;
    activePageId: string;
    variables: ColorVariable[];
  }) => void;
  renameFile: (id: string, name: string) => void;
  toggleStarFile: (id: string) => void;
  duplicateFile: (id: string) => void;
  trashFile: (id: string) => void;
  restoreFile: (id: string) => void;
  deleteFilePermanently: (id: string) => void;
  importFileJson: (jsonText: string) => boolean;

  // Versions
  saveVersion: (name: string, description: string) => void;
  deleteVersion: (versionId: string) => void;
}

const persisted = loadAppData();
const defaultAccounts: UserAccount[] = persisted?.accounts || [
  {
    id: 'user_demo',
    name: 'Demo Designer',
    email: 'demo@draftloom.local',
    password: 'password',
    role: 'Product Designer',
    avatarColor: '#0D99FF',
    plan: 'Professional',
  },
];

const initialUser: UserAccount | null = persisted?.currentUser ?? defaultAccounts[0];
const initialFiles: DesignFile[] = persisted?.files?.length ? persisted.files : seedInitialFiles();

export const useAppStore = create<AppState>((set, get) => ({
  route: initialUser ? 'dashboard' : 'auth',
  dashboardSection: 'recents',
  theme: persisted?.theme || 'light',
  accounts: defaultAccounts,
  currentUser: initialUser,
  files: initialFiles,
  activeFileId: initialFiles[0]?.id || null,
  accountModalOpen: false,
  versionPanelOpen: false,
  toasts: [],

  setRoute: (route) => set({ route }),
  setDashboardSection: (dashboardSection) => set({ dashboardSection }),
  setTheme: (theme) => {
    set({ theme });
    persistAppData(get());
  },
  toggleTheme: () => {
    set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' }));
    persistAppData(get());
  },
  setAccountModalOpen: (accountModalOpen) => set({ accountModalOpen }),
  setVersionPanelOpen: (versionPanelOpen) => set({ versionPanelOpen }),

  showToast: (text) => {
    const id = uid('toast');
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 2600);
  },

  signIn: (email, password) => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };
    const existing = get().accounts.find((a) => a.email.toLowerCase() === clean);
    if (existing) {
      if (existing.password && existing.password !== password) {
        return { ok: false, error: 'Incorrect password. Try "password" for demo@draftloom.local.' };
      }
      set({ currentUser: existing, route: 'dashboard' });
      persistAppData(get());
      get().showToast(`Welcome back, ${existing.name}`);
      return { ok: true };
    }
    return { ok: false, error: 'No account found with that email. Create an account instead.' };
  },

  signUp: (name, email, password) => {
    const clean = email.trim().toLowerCase();
    if (!name.trim()) return { ok: false, error: 'Please enter your name.' };
    if (!clean || !clean.includes('@')) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };
    if (get().accounts.some((a) => a.email.toLowerCase() === clean)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const user: UserAccount = {
      id: uid('usr'),
      name: name.trim(),
      email: clean,
      password,
      role: 'Product Designer',
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      plan: 'Free',
    };
    set((s) => ({
      accounts: [...s.accounts, user],
      currentUser: user,
      route: 'dashboard',
    }));
    persistAppData(get());
    get().showToast(`Account created — welcome, ${user.name}!`);
    return { ok: true };
  },

  signInDemo: () => {
    const demo = get().accounts[0] || defaultAccounts[0];
    set({ currentUser: demo, route: 'dashboard' });
    persistAppData(get());
    get().showToast(`Signed in as ${demo.name}`);
  },

  signOut: () => {
    set({ currentUser: null, route: 'auth', accountModalOpen: false, versionPanelOpen: false });
    persistAppData(get());
  },

  updateProfile: (patch) => {
    const u = get().currentUser;
    if (!u) return;
    const updated = { ...u, ...patch };
    set((s) => ({
      currentUser: updated,
      accounts: s.accounts.map((a) => (a.id === u.id ? updated : a)),
    }));
    persistAppData(get());
    get().showToast('Account settings updated');
  },

  createFileFromTemplate: (templateId, name) => {
    const tpl = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[TEMPLATES.length - 1];
    const data = tpl.build();
    const now = new Date().toISOString();
    const id = uid('file');
    const newFile: DesignFile = {
      id,
      name: name || (tpl.id === 'tpl_blank' ? 'Untitled' : tpl.name),
      folder: 'drafts',
      starred: false,
      trashed: false,
      createdAt: now,
      updatedAt: now,
      pages: data.pages,
      nodes: data.nodes,
      activePageId: data.activePageId,
      variables: DEFAULT_VARIABLES,
      versions: [],
    };
    set((s) => ({
      files: [newFile, ...s.files],
      activeFileId: id,
      route: 'editor',
    }));
    persistAppData(get());
    get().showToast(`Created “${newFile.name}”`);
    return id;
  },

  openFile: (fileId) => {
    const f = get().files.find((x) => x.id === fileId);
    if (!f) return;
    set({ activeFileId: fileId, route: 'editor', versionPanelOpen: false });
  },

  syncActiveFileData: (data) => {
    const activeId = get().activeFileId;
    if (!activeId) return;
    set((s) => ({
      files: s.files.map((f) =>
        f.id === activeId
          ? {
              ...f,
              name: data.name,
              pages: data.pages,
              nodes: data.nodes,
              activePageId: data.activePageId,
              variables: data.variables,
              updatedAt: new Date().toISOString(),
            }
          : f
      ),
    }));
    persistAppData(get());
  },

  renameFile: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((s) => ({
      files: s.files.map((f) => (f.id === id ? { ...f, name: trimmed, updatedAt: new Date().toISOString() } : f)),
    }));
    persistAppData(get());
  },

  toggleStarFile: (id) => {
    set((s) => ({
      files: s.files.map((f) => (f.id === id ? { ...f, starred: !f.starred } : f)),
    }));
    persistAppData(get());
  },

  duplicateFile: (id) => {
    const orig = get().files.find((f) => f.id === id);
    if (!orig) return;
    const now = new Date().toISOString();
    const copy: DesignFile = {
      ...JSON.parse(JSON.stringify(orig)),
      id: uid('file'),
      name: `${orig.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
      trashed: false,
    };
    set((s) => ({ files: [copy, ...s.files] }));
    persistAppData(get());
    get().showToast(`Duplicated “${orig.name}”`);
  },

  trashFile: (id) => {
    set((s) => ({
      files: s.files.map((f) => (f.id === id ? { ...f, trashed: true } : f)),
    }));
    persistAppData(get());
    get().showToast('Moved file to Trash');
  },

  restoreFile: (id) => {
    set((s) => ({
      files: s.files.map((f) => (f.id === id ? { ...f, trashed: false } : f)),
    }));
    persistAppData(get());
    get().showToast('File restored from Trash');
  },

  deleteFilePermanently: (id) => {
    set((s) => ({ files: s.files.filter((f) => f.id !== id) }));
    persistAppData(get());
    get().showToast('File permanently deleted');
  },

  importFileJson: (jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed.pages) || !parsed.nodes) return false;
      const now = new Date().toISOString();
      const id = uid('file');
      const newFile: DesignFile = {
        id,
        name: parsed.name || 'Imported File',
        folder: 'drafts',
        starred: false,
        trashed: false,
        createdAt: now,
        updatedAt: now,
        pages: parsed.pages,
        nodes: parsed.nodes,
        activePageId: parsed.activePageId || parsed.pages[0].id,
        variables: parsed.variables || DEFAULT_VARIABLES,
        versions: [],
      };
      set((s) => ({ files: [newFile, ...s.files], activeFileId: id, route: 'editor' }));
      persistAppData(get());
      get().showToast(`Imported “${newFile.name}”`);
      return true;
    } catch {
      return false;
    }
  },

  saveVersion: (name, description) => {
    const activeId = get().activeFileId;
    const f = get().files.find((x) => x.id === activeId);
    if (!f) return;
    const version: FileVersion = {
      id: uid('ver'),
      name: name.trim() || 'Named version',
      description: description.trim(),
      author: get().currentUser?.name || 'You',
      createdAt: new Date().toISOString(),
      pages: JSON.parse(JSON.stringify(f.pages)),
      nodes: JSON.parse(JSON.stringify(f.nodes)),
      activePageId: f.activePageId,
    };
    set((s) => ({
      files: s.files.map((x) =>
        x.id === activeId ? { ...x, versions: [version, ...x.versions] } : x
      ),
    }));
    persistAppData(get());
    get().showToast(`Saved version “${version.name}”`);
  },

  deleteVersion: (versionId) => {
    const activeId = get().activeFileId;
    set((s) => ({
      files: s.files.map((x) =>
        x.id === activeId
          ? { ...x, versions: x.versions.filter((v) => v.id !== versionId) }
          : x
      ),
    }));
    persistAppData(get());
  },
}));
