import { COURSES } from '../data/courses.data';
import {
  durationRangeOf,
  EMPTY_FILTERS,
  filterCourses,
  filtersToQueryParams,
  hasActiveFilters,
  normalizeText,
  parseFilters,
} from './course-filters';

describe('course-filters', () => {
  it('normaliza acentos e caixa', () => {
    expect(normalizeText('  Acessibilidade ÇÃO ')).toBe('acessibilidade cao');
  });

  it.each([
    [2, 'curta'],
    [4, 'curta'],
    [4.5, 'media'],
    [10, 'media'],
    [12, 'longa'],
  ] as const)('classifica %s h como %s', (hours, range) => {
    expect(durationRangeOf(hours)).toBe(range);
  });

  it('ignora query params inválidos', () => {
    expect(parseFilters({ q: 'react', categoria: 'xpto', nivel: 'expert', duracao: '' })).toEqual({
      ...EMPTY_FILTERS,
      q: 'react',
    });
    expect(parseFilters({ categoria: 'toString' }).category).toBe('');
  });

  it('aceita valores válidos', () => {
    expect(parseFilters({ categoria: 'mobile', nivel: 'avancado', duracao: 'longa' })).toEqual({
      q: '',
      category: 'mobile',
      level: 'avancado',
      duration: 'longa',
    });
  });

  it('gera query params omitindo vazios', () => {
    expect(filtersToQueryParams({ ...EMPTY_FILTERS, q: '  ', level: 'iniciante' })).toEqual({
      q: null,
      categoria: null,
      nivel: 'iniciante',
      duracao: null,
    });
  });

  it('detecta filtros ativos', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, duration: 'curta' })).toBe(true);
  });

  it('sem filtros retorna todos os cursos', () => {
    expect(filterCourses(COURSES, EMPTY_FILTERS)).toHaveLength(COURSES.length);
  });

  it('filtra por categoria, nível e duração combinados', () => {
    const result = filterCourses(COURSES, {
      ...EMPTY_FILTERS,
      category: 'front-end',
      level: 'iniciante',
      duration: 'curta',
    });
    expect(result.map((c) => c.id)).toEqual(['react-essencial']);
  });

  it('busca por título, tag ou instrutor sem diferenciar acentos', () => {
    expect(filterCourses(COURSES, { ...EMPTY_FILTERS, q: 'signals' }).map((c) => c.id)).toEqual([
      'angular-moderno',
    ]);
    expect(
      filterCourses(COURSES, { ...EMPTY_FILTERS, q: 'marina albuquerque' }).map((c) => c.id),
    ).toEqual(['angular-moderno', 'typescript-pro']);
    expect(filterCourses(COURSES, { ...EMPTY_FILTERS, q: 'acessibilidade web' })).toHaveLength(1);
  });

  it('retorna vazio quando nada corresponde', () => {
    expect(filterCourses(COURSES, { ...EMPTY_FILTERS, q: 'cobol' })).toEqual([]);
  });
});
