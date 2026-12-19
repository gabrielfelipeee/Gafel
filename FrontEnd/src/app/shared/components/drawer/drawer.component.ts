import { Component, signal, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { IconButtonComponent } from '../icon-button/icon-button.component';

@Component({
  selector: 'app-drawer',
  templateUrl: './drawer.component.html',
  imports: [IconButtonComponent],
  providers: [provideIcons({ heroXMark })],
})
export class DrawerComponent {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();

  readonly isDrawerOpen = signal(false);

  onOpen(): void {
    this.isDrawerOpen.set(true);
  }
  onClose(): void {
    this.isDrawerOpen.set(false);
  }
}
