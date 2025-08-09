import { Injectable, signal, effect, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  public isDark = signal(false);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    const isBrowser = isPlatformBrowser(this.platformId);
    
    if (isBrowser) {
      // Detectar preferencia del sistema o localStorage
      const savedTheme = localStorage.getItem('risk-radar-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
      this.setTheme(shouldBeDark);

      // Aplicar cambios al DOM cuando cambie el tema
      effect(() => {
        this.applyThemeToDOM(this.isDark());
      });
    }
  }

  toggleTheme(): void {
    this.setTheme(!this.isDark());
  }

  setTheme(dark: boolean): void {
    this.isDark.set(dark);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('risk-radar-theme', dark ? 'dark' : 'light');
    }
  }

  private applyThemeToDOM(dark: boolean): void {
    if (isPlatformBrowser(this.platformId)) {
      const root = document.documentElement;
      if (dark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }
}
