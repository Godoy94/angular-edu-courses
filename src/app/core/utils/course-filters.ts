import {
  CATEGORY_LABELS,
  Course,
  CourseCategory,
  CourseFilters,
  CourseLevel,
  DURATION_LABELS,
  DurationRange,
  LEVEL_LABELS,
} from '../models/course.model';

export const EMPTY_FILTERS: CourseFilters = { q: '', category: '', level: '', duration: '' };

/** Remove acentos e normaliza caixa para buscas tolerantes ("introdução" casa com "introducao"). */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function durationRangeOf(hours: number): DurationRange {
  if (hours <= 4) return 'curta';
  if (hours <= 10) return 'media';
  return 'longa';
}

function isKeyOf<T extends string>(labels: Record<T, string>, value: unknown): value is T {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(labels, value);
}

/** Converte query params (possivelmente inválidos) em filtros seguros. */
export function parseFilters(params: Record<string, string | null | undefined>): CourseFilters {
  const category = params['categoria'];
  const level = params['nivel'];
  const duration = params['duracao'];
  return {
    q: (params['q'] ?? '').slice(0, 80),
    category: isKeyOf<CourseCategory>(CATEGORY_LABELS, category) ? category : '',
    level: isKeyOf<CourseLevel>(LEVEL_LABELS, level) ? level : '',
    duration: isKeyOf<DurationRange>(DURATION_LABELS, duration) ? duration : '',
  };
}

/** Converte filtros em query params, omitindo valores vazios para URLs limpas. */
export function filtersToQueryParams(filters: CourseFilters): Record<string, string | null> {
  return {
    q: filters.q.trim() || null,
    categoria: filters.category || null,
    nivel: filters.level || null,
    duracao: filters.duration || null,
  };
}

export function hasActiveFilters(filters: CourseFilters): boolean {
  return Boolean(filters.q.trim() || filters.category || filters.level || filters.duration);
}

export function filterCourses(courses: readonly Course[], filters: CourseFilters): Course[] {
  const terms = normalizeText(filters.q).split(/\s+/).filter(Boolean);
  return courses.filter((course) => {
    if (filters.category && course.category !== filters.category) return false;
    if (filters.level && course.level !== filters.level) return false;
    if (filters.duration && durationRangeOf(course.workloadHours) !== filters.duration)
      return false;
    if (terms.length === 0) return true;
    const haystack = normalizeText(
      [course.title, course.subtitle, course.instructor, ...course.tags].join(' '),
    );
    return terms.every((term) => haystack.includes(term));
  });
}
