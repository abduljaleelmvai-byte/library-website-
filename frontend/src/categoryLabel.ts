import { Category } from './types';

type CatLike = Pick<Category, 'codeNumber' | 'name'> &
  Partial<Pick<Category, 'nameMalayalam'>>;

/** Category numbers are shown two-digit: 01, 02 ... */
export const catNo = (n: number | undefined | null) =>
  n === undefined || n === null ? '' : String(n).padStart(2, '0');

/** Name in the site's current language ('both' shows Malayalam · English). */
export function catName(
  cat: CatLike | undefined | null,
  siteLang: 'both' | 'en' | 'ml',
): string {
  if (!cat) return '';
  const ml = cat.nameMalayalam || '';
  if (siteLang === 'ml') return ml || cat.name;
  if (siteLang === 'en' || !ml) return cat.name;
  return `${ml} · ${cat.name}`;
}
