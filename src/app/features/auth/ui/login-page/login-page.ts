import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthStore } from '../../state/auth.store';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  private authStore = inject(AuthStore);
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);

  readonly isSubmitting = this.authStore.isLoading;
  readonly errorMessage = this.authStore.error;

  readonly loginForm = this.formBuilder.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(3)]],
  });

  constructor() {
    if (this.authStore.isLoggedIn()) {
      void this.router.navigate(['/news']);
    }
  }

  submit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.authStore.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        void this.router.navigate(['/news']);
      },
      error: () => {
        // The store exposes the message state; the page only prevents an unhandled stream error.
      },
    });
  }
}
