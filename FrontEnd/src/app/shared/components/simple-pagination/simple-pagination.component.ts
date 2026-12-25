import { Component, computed, input, output } from '@angular/core';
import { IconButtonComponent } from '../icon-button/icon-button.component';

@Component({
  selector: 'app-simple-pagination',
  imports: [IconButtonComponent],
  templateUrl: './simple-pagination.component.html',
})
export class SimplePaginationComponent {
  readonly total = input.required<number>();
  readonly offset = input.required<number>();
  readonly limit = input<number>(20);
  readonly isLoading = input(false);

  readonly currentPage = computed(() => Math.floor(this.offset() / this.limit()) + 1);

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.limit())));

  readonly firstItemIndex = computed(() => (this.total() === 0 ? 0 : this.offset() + 1));
  readonly lastItemIndex = computed(() => Math.min(this.offset() + this.limit(), this.total()));

  readonly pageChanged = output<number>();

  previousPage(): void {
    if (this.currentPage() <= 1 || this.isLoading()) return;

    this.pageChanged.emit(Math.max(0, this.offset() - this.limit()));
  }
  nextPage(): void {
    if (this.currentPage() >= this.totalPages() || this.isLoading()) return;

    this.pageChanged.emit(this.offset() + this.limit());
  }
}
