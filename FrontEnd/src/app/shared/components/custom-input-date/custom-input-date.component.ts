import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroCalendar,
  heroChevronLeft,
  heroChevronRight,
  heroXMark,
} from '@ng-icons/heroicons/outline';
import { getControlErrorMessage } from '@shared/utils/get-control-error-message.utils';
import { FormFieldErrorMessages } from '@shared/types/form-validation.types';
import 'cally';
import { IconButtonComponent } from '../icon-button/icon-button.component';

let nextId = 0;

@Component({
  selector: 'app-custom-input-date',
  templateUrl: './custom-input-date.component.html',
  styleUrl: './custom-input-date.component.scss',
  imports: [NgIcon, NgClass, IconButtonComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  viewProviders: [provideIcons({ heroChevronLeft, heroChevronRight, heroXMark, heroCalendar })],
})
export class CustomInputDateComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly icon = input<string>('heroCalendar');
  readonly placeholder = input<string>('dd/mm/yyyy');
  readonly errorMessages = input<FormFieldErrorMessages>();

  /** Datas no formato YYYY-MM-DD */
  readonly min = input('');
  readonly max = input('');

  private ngControl = inject(NgControl, { optional: true, self: true });
  private onChange?: (value: string | null) => void;
  private onTouched?: () => void;

  private popover = viewChild.required<ElementRef<HTMLElement>>('popover');

  private readonly id = nextId++;
  readonly popoverId = `custom-input-date-${this.id}`;
  readonly anchorName = `--custom-input-date-${this.id}`;

  readonly value = signal('');
  readonly isDisabled = signal(false);
  readonly displayValue = computed(() => this.value().split('-').reverse().join('/'));

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  // #region ControlValueAccessor
  writeValue(value: string | null): void {
    this.value.set(value ? value.slice(0, 10) : '');
  }
  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }
  // #endregion ControlValueAccessor

  handleChange(event: Event): void {
    event.stopPropagation();

    this.setValue((event.target as HTMLElement & { value: string }).value);
    this.popover().nativeElement.hidePopover();
  }
  handleClear(): void {
    this.setValue('');
    this.handleTouched();
  }
  handleToggle(event: Event): void {
    if ((event as ToggleEvent).newState === 'closed') this.handleTouched();
  }
  handleTouched(): void {
    if (this.onTouched) this.onTouched();
  }

  private setValue(value: string): void {
    this.value.set(value);
    this.onChange?.(value || null);
  }

  get errorMessage(): string | null {
    if (!this.errorMessages()) return null;

    return getControlErrorMessage(this.ngControl?.control ?? null, this.errorMessages()!);
  }

  get isInvalid(): boolean {
    return !!this.ngControl?.invalid && !!this.ngControl?.touched;
  }
}
