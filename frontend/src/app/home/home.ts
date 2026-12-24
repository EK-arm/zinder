import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  imports: [],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  loggedUser = this.authService.currentUser;

  name = computed(() => {
    const user = this.loggedUser();
    return user ? `${user.firstName} ${user.lastName}` : '';
  });

  role = computed(() => this.loggedUser()?.role ?? '');

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
