export type CourseLevel = 'iniciante' | 'intermediario' | 'avancado';

export type CourseCategory =
  'front-end' | 'back-end' | 'mobile' | 'dados-ia' | 'design' | 'carreira';

export type DurationRange = 'curta' | 'media' | 'longa';

export type LessonType = 'texto' | 'video';

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  durationMinutes: number;
  /** Parágrafos de conteúdo (aulas em texto) ou transcrição resumida (aulas em vídeo). */
  content: string[];
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface Quiz {
  passingScore: number;
  questions: QuizQuestion[];
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: Lesson[];
  quiz: Quiz;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: CourseCategory;
  level: CourseLevel;
  workloadHours: number;
  instructor: string;
  rating: number;
  students: number;
  tags: string[];
  color: string;
  modules: CourseModule[];
}

export interface CourseFilters {
  q: string;
  category: CourseCategory | '';
  level: CourseLevel | '';
  duration: DurationRange | '';
}

export const CATEGORY_LABELS: Record<CourseCategory, string> = {
  'front-end': 'Front-end',
  'back-end': 'Back-end',
  mobile: 'Mobile',
  'dados-ia': 'Dados & IA',
  design: 'Design & UX',
  carreira: 'Carreira',
};

export const LEVEL_LABELS: Record<CourseLevel, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export const DURATION_LABELS: Record<DurationRange, string> = {
  curta: 'Até 4 horas',
  media: 'De 4 a 10 horas',
  longa: 'Mais de 10 horas',
};
