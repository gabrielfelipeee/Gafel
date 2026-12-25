import { Component, signal, input, output } from '@angular/core';
import { provideIcons, NgIcon } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { IconButtonComponent } from '../icon-button/icon-button.component';

@Component({
  selector: 'app-drawer',
  templateUrl: './drawer.component.html',
  imports: [IconButtonComponent, NgIcon],
  providers: [provideIcons({ heroXMark })],
})
export class DrawerComponent {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly maxWidth = input<number>(450); // Em px

  readonly opened = output<void>();

  readonly isDrawerOpen = signal(false);

  onOpen(): void {
    this.isDrawerOpen.set(true);
    this.opened.emit();
  }
  onClose(): void {
    this.isDrawerOpen.set(false);
  }
}
