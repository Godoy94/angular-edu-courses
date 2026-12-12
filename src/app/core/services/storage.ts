import { InjectionToken } from '@angular/core';

/** Abstração do Storage para facilitar testes e ambientes sem localStorage. */
export const APP_STORAGE = new InjectionToken<Storage | null>('APP_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
      return null;
    }
  },
});
