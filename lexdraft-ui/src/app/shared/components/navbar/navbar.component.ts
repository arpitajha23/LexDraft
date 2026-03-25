import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslateModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  authService = inject(AuthService);
  translate = inject(TranslateService);

  get currentLang() {
    return this.translate.currentLang || this.translate.defaultLang;
  }

  toggleLanguage() {
    const newLang = this.currentLang === 'en' ? 'hi' : 'en';
    this.translate.use(newLang);
  }

  logout() {
    this.authService.logout();
  }
}
