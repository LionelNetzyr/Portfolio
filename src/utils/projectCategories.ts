import type { PortfolioProject } from '../data/portfolio';

// campaign categories: explicit list first, then any derived from works
export function projectCategories(project: PortfolioProject): string[] {
  const fromWorks = Array.from(
    new Set(project.works.map((w) => (w.category || '').trim()).filter(Boolean))
  );
  return Array.from(new Set([...project.categories, ...fromWorks]));
}
