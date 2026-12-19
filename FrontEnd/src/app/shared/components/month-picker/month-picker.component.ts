import { NgClass } from '@angular/common';
import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroChevronDown, heroChevronLeft, heroChevronRight } from '@ng-icons/heroicons/outline';
import { IconButtonComponent } from '../icon-button/icon-button.component';

const LOCALE = 'pt-BR';
const TIME_ZONE_BRASILIA = 'America/Sao_Paulo';
const MONTH_YEAR_PATTERN = /^(0[1-9]|1[0-2])-(\d{4})$/;

interface MonthYear {
  month: number; // 0-11
  year: number;
}

// Formatadores
const longLabelFormatter = new Intl.DateTimeFormat(LOCALE, {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const shortMonthFormatter = new Intl.DateTimeFormat(LOCALE, { month: 'short', timeZone: 'UTC' });
const brasiliaNowFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE_BRASILIA,
  year: 'numeric',
  month: 'numeric',
});

function parseMonthYear(value: string | undefined): MonthYear | null {
  const match = MONTH_YEAR_PATTERN.exec(value ?? '');
  return match ? { month: Number(match[1]) - 1, year: Number(match[2]) } : null;
}
function toUtcDate({ month, year }: MonthYear): Date {
  return new Date(Date.UTC(year, month, 1));
}
function getCurrentMonthYear(): MonthYear {
  const parts = Object.fromEntries(
    brasiliaNowFormatter.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );

  return { month: Number(parts['month']) - 1, year: Number(parts['year']) };
}

function capitalize(text: string): string {
  return text.replace(/^./, char => char.toLocaleUpperCase(LOCALE));
}

@Component({
  selector: 'app-month-picker',
  templateUrl: './month-picker.component.html',
  imports: [IconButtonComponent, NgIcon, NgClass],
  providers: [provideIcons({ heroChevronLeft, heroChevronRight, heroChevronDown })],
})
export class MonthPickerComponent {
  readonly value = input<string | undefined>(); // 'MM-YYYY'
  readonly valueChange = output<string>();

  // Acompanha o input, mas permite seleção local imediata
  private readonly current = linkedSignal(() => this.value());

  // Se vazio ou inválido, usa o mês atual de Brasília (sem emitir)
  private readonly parsed = computed(() => parseMonthYear(this.current()) ?? getCurrentMonthYear());

  // Ano exibido na grade: acompanha a seleção, mas pode ser navegado livremente
  readonly viewYear = linkedSignal(() => this.parsed().year);

  readonly label = computed(() => capitalize(longLabelFormatter.format(toUtcDate(this.parsed()))));

  readonly months = computed(() => {
    const year = this.viewYear();

    return Array.from({ length: 12 }, (_, month) => ({
      index: month,
      name: shortMonthFormatter.format(toUtcDate({ month, year })).replace('.', ''),
    }));
  });

  onPrevMonth(): void {
    this.shiftMonth(-1);
  }
  onNextMonth(): void {
    this.shiftMonth(1);
  }

  onPrevYear(): void {
    this.viewYear.update(year => year - 1);
  }
  onNextYear(): void {
    this.viewYear.update(year => year + 1);
  }

  onSelectMonth(month: number): void {
    this.select({ month, year: this.viewYear() });

    // Fecha o dropdown do DaisyUI (ele abre por foco)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  isSelected(index: number): boolean {
    const { month, year } = this.parsed();
    return month === index && year === this.viewYear();
  }

  private shiftMonth(delta: number): void {
    const { month, year } = this.parsed();

    // O Date resolve a virada de ano (ex.: mês 11 + 1 => janeiro do ano seguinte)
    const shifted = new Date(Date.UTC(year, month + delta, 1));

    this.select({ month: shifted.getUTCMonth(), year: shifted.getUTCFullYear() });
  }

  private select({ month, year }: MonthYear): void {
    const value = `${String(month + 1).padStart(2, '0')}-${year}`;

    this.current.set(value);
    this.valueChange.emit(value);
  }
}
