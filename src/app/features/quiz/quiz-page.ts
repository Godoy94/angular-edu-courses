import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { FormControl, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CourseModule } from '../../core/models/course.model';
import { CourseService } from '../../core/services/course.service';
import { ProgressStore } from '../../core/services/progress-store';
import { feedbackMessage, QuizResult, scoreQuiz } from '../../core/utils/quiz-scoring';

export type QuizForm = FormRecord<FormControl<string | null>>;

export function buildQuizForm(module: CourseModule | undefined): QuizForm {
  const form = new FormRecord<FormControl<string | null>>({});
  for (const q of module?.quiz.questions ?? []) {
    form.addControl(q.id, new FormControl<string | null>(null, Validators.required));
  }
  return form;
}

@Component({
  selector: 'app-quiz-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './quiz-page.html',
  styleUrl: './quiz-page.scss',
})
export class QuizPage {
  private readonly courseService = inject(CourseService);
  private readonly store = inject(ProgressStore);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);

  readonly courseId = input.required<string>();
  readonly moduleId = input.required<string>();

  readonly course = computed(() => this.courseService.getById(this.courseId()));
  readonly module = computed(() => this.course()?.modules.find((m) => m.id === this.moduleId()));
  protected readonly moduleIndex = computed(
    () => this.course()?.modules.findIndex((m) => m.id === this.moduleId()) ?? -1,
  );
  readonly nextModule = computed(() => this.course()?.modules[this.moduleIndex() + 1] ?? null);
  readonly form = computed(() => buildQuizForm(this.module()));
  readonly record = computed(() => this.store.quizRecord(this.courseId(), this.moduleId()));
  readonly coursePercent = computed(() => this.store.percentOf(this.courseId()));

  readonly result = signal<QuizResult | null>(null);
  readonly showErrors = signal(false);
  readonly unanswered = signal<string[]>([]);

  private readonly resultHeading = viewChild<ElementRef<HTMLElement>>('resultHeading');
  private readonly errorSummary = viewChild<ElementRef<HTMLElement>>('errorSummary');

  protected readonly feedback = computed(() => {
    const r = this.result();
    return r ? feedbackMessage(r) : '';
  });

  constructor() {
    effect(() => {
      this.module();
      untracked(() => this.resetState());
    });
  }

  questionResult(questionId: string) {
    return this.result()?.results.find((r) => r.questionId === questionId) ?? null;
  }

  optionText(questionId: string, optionId: string | null): string {
    const question = this.module()?.quiz.questions.find((q) => q.id === questionId);
    return question?.options.find((o) => o.id === optionId)?.text ?? '';
  }

  submit(): void {
    const module = this.module();
    if (!module || this.result()) return;
    const form = this.form();
    if (form.invalid) {
      form.markAllAsTouched();
      this.unanswered.set(
        module.quiz.questions.filter((q) => form.controls[q.id]?.invalid).map((q) => q.id),
      );
      this.showErrors.set(true);
      this.focusAfterRender(() => this.errorSummary()?.nativeElement);
      return;
    }
    const result = scoreQuiz(module.quiz, form.getRawValue());
    this.store.recordQuiz(this.courseId(), module.id, result.score, result.passed);
    this.result.set(result);
    this.showErrors.set(false);
    form.disable();
    this.focusAfterRender(() => this.resultHeading()?.nativeElement);
  }

  retry(): void {
    this.resetState();
    this.focusAfterRender(() => this.document.querySelector<HTMLElement>('input[type="radio"]'));
  }

  focusQuestion(event: Event, questionId: string): void {
    event.preventDefault();
    this.document.getElementById(`${questionId}-opcao-0`)?.focus();
  }

  questionNumber(questionId: string): number {
    return (this.module()?.quiz.questions.findIndex((q) => q.id === questionId) ?? -1) + 1;
  }

  private resetState(): void {
    const form = this.form();
    form.reset();
    form.enable();
    this.result.set(null);
    this.showErrors.set(false);
    this.unanswered.set([]);
  }

  private focusAfterRender(target: () => HTMLElement | null | undefined): void {
    afterNextRender(() => target()?.focus(), { injector: this.injector });
  }
}
