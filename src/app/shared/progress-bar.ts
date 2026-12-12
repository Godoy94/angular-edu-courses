import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="track"
      role="progressbar"
      [attr.aria-label]="label()"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="clamped()"
      [attr.aria-valuetext]="clamped() + '% concluído'"
    >
      <div class="fill" [class.fill--done]="clamped() === 100" [style.width.%]="clamped()"></div>
    </div>
    @if (showValue()) {
      <span class="value" aria-hidden="true">{{ clamped() }}%</span>
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .track {
      flex: 1;
      height: 8px;
      border-radius: 999px;
      background: var(--color-surface-alt);
      overflow: hidden;
    }
    .fill {
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--color-primary), #9775fa);
      transition: width 0.3s ease;
    }
    .fill--done {
      background: var(--color-success);
    }
    .value {
      font-size: 0.8rem;
      font-weight: 700;
      min-width: 3ch;
      text-align: right;
    }
  `,
})
export class ProgressBar {
  readonly value = input.required<number>();
  readonly label = input('Progresso do curso');
  readonly showValue = input(true);

  protected readonly clamped = computed(() =>
    Math.min(100, Math.max(0, Math.round(this.value() || 0))),
  );
}
