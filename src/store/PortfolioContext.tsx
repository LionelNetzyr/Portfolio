import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  driveEmbedUrl,
  seedPortfolioData,
  uid,
  type Copy,
  type HomeCopy,
  type PortfolioArticle,
  type PortfolioData,
  type PortfolioProject,
  type PortfolioService,
  type PortfolioWork,
} from '../data/portfolio';

type HomeSection = keyof HomeCopy;
type CopySection = keyof Copy;

interface PortfolioStore {
  data: PortfolioData;
  editing: boolean;
  setEditing: (v: boolean) => void;
  updateHome: (section: HomeSection, patch: Record<string, unknown>) => void;
  setHomeServicesList: (list: { title: string; service: string }[]) => void;
  updateCopy: (section: CopySection, patch: Record<string, unknown>) => void;
  updateProject: (id: string, patch: Partial<PortfolioProject>) => void;
  addProject: () => void;
  removeProject: (id: string) => void;
  addProjectWork: (projectId: string, patch?: Partial<PortfolioWork>) => void;
  updateProjectWork: (projectId: string, workId: string, patch: Partial<PortfolioWork>) => void;
  removeProjectWork: (projectId: string, workId: string) => void;
  updateService: (id: string, patch: Partial<PortfolioService>) => void;
  addService: () => void;
  removeService: (id: string) => void;
  updateArticle: (id: string, patch: Partial<PortfolioArticle>) => void;
  addArticle: () => void;
  removeArticle: (id: string) => void;
  driveEmbed: (src: string) => string;
}

const PortfolioContext = createContext<PortfolioStore | null>(null);

function updateList<T extends { id: string }>(list: T[], id: string, patch: Partial<T>): T[] {
  return list.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

function removeFromList<T extends { id: string }>(list: T[], id: string): T[] {
  return list.filter((item) => item.id !== id);
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(seedPortfolioData);
  const [editing, setEditing] = useState(false);

  const updateHome = useCallback((section: HomeSection, patch: Record<string, unknown>) => {
    setData((d) => {
      const cur = d.home[section] as unknown as Record<string, unknown>;
      return { ...d, home: { ...d.home, [section]: { ...cur, ...patch } } };
    });
  }, []);

  const setHomeServicesList = useCallback((list: { title: string; service: string }[]) => {
    setData((d) => ({
      ...d,
      home: {
        ...d.home,
        services: { ...d.home.services, list },
      },
    }));
  }, []);

  const updateCopy = useCallback((section: CopySection, patch: Record<string, unknown>) => {
    setData((d) => {
      const cur = d.copy[section] as unknown as Record<string, unknown>;
      return { ...d, copy: { ...d.copy, [section]: { ...cur, ...patch } } };
    });
  }, []);

  const updateProject = useCallback((id: string, patch: Partial<PortfolioProject>) => {
    setData((d) => ({ ...d, projects: updateList(d.projects, id, patch) }));
  }, []);

  const addProject = useCallback(() => {
    setData((d) => ({
      ...d,
      projects: [
        ...d.projects,
        { id: uid('project'), title: '', category: '', description: '', type: 'video', placeholder: true, works: [], categories: [] },
      ],
    }));
  }, []);

  const removeProject = useCallback((id: string) => {
    setData((d) => ({ ...d, projects: removeFromList(d.projects, id) }));
  }, []);

  const addProjectWork = useCallback((projectId: string, patch?: Partial<PortfolioWork>) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              works: [
                ...p.works,
                { id: uid('work'), category: '', title: '', description: '', process: '', type: 'video', ...patch },
              ],
            }
          : p
      ),
    }));
  }, []);

  const updateProjectWork = useCallback((projectId: string, workId: string, patch: Partial<PortfolioWork>) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((p) =>
        p.id === projectId
          ? { ...p, works: p.works.map((w) => (w.id === workId ? { ...w, ...patch } : w)) }
          : p
      ),
    }));
  }, []);

  const removeProjectWork = useCallback((projectId: string, workId: string) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((p) =>
        p.id === projectId ? { ...p, works: p.works.filter((w) => w.id !== workId) } : p
      ),
    }));
  }, []);

  const updateService = useCallback((id: string, patch: Partial<PortfolioService>) => {
    setData((d) => ({ ...d, services: updateList(d.services, id, patch) }));
  }, []);

  const addService = useCallback(() => {
    setData((d) => ({
      ...d,
      services: [...d.services, { id: uid('service'), title: '', description: '', process: '', type: 'video' }],
    }));
  }, []);

  const removeService = useCallback((id: string) => {
    setData((d) => ({ ...d, services: removeFromList(d.services, id) }));
  }, []);

  const updateArticle = useCallback((id: string, patch: Partial<PortfolioArticle>) => {
    setData((d) => ({ ...d, articles: updateList(d.articles, id, patch) }));
  }, []);

  const addArticle = useCallback(() => {
    setData((d) => ({
      ...d,
      articles: [...d.articles, { id: uid('article'), title: '', category: '', date: '', excerpt: '', body: '' }],
    }));
  }, []);

  const removeArticle = useCallback((id: string) => {
    setData((d) => ({ ...d, articles: removeFromList(d.articles, id) }));
  }, []);

  const value = useMemo<PortfolioStore>(
    () => ({
      data,
      editing,
      setEditing,
      updateHome,
      setHomeServicesList,
      updateCopy,
      updateProject,
      addProject,
      removeProject,
      addProjectWork,
      updateProjectWork,
      removeProjectWork,
      updateService,
      addService,
      removeService,
      updateArticle,
      addArticle,
      removeArticle,
      driveEmbed: (src) => driveEmbedUrl(src),
    }),
    [data, editing, setEditing, updateHome, setHomeServicesList, updateCopy, updateProject, addProject, removeProject, addProjectWork, updateProjectWork, removeProjectWork, updateService, addService, removeService, updateArticle, addArticle, removeArticle],
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio(): PortfolioStore {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}