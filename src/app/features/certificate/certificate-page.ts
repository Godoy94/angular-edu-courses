import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ProgressStore } from '../../core/services/progress-store';
import { certificateCode } from '../../core/utils/certificate';

@Component({
  selector: 'app-certificate-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, ReactiveFormsModule],
  templateUrl: './certificate-page.html',
  styleUrl: './certificate-page.scss',
})
export class CertificatePage {
  private readonly courseService = inject(CourseService);
  private readonly store = inject(ProgressStore);

  readonly courseId = input.required<string>();

  readonly course = computed(() => this.courseService.getById(this.courseId()));
  readonly completedAt = computed(
    () => this.store.progressOf(this.courseId())?.completedAt ?? new Date().toISOString(),
  );
  readonly studentName = this.store.studentName;
  readonly code = computed(() =>
    certificateCode(this.courseId(), this.completedAt(), this.studentName()),
  );

  readonly form = new FormGroup({
    name: new FormControl(this.store.studentName(), {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
    }),
  });
  readonly nameControl = this.form.controls.name;

  saveName(): void {
    if (this.nameControl.invalid) {
      this.nameControl.markAsTouched();
      return;
    }
    this.store.setStudentName(this.nameControl.value);
  }

  print(): void {
    window.print();
  }
}
