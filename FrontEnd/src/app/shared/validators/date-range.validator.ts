import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const DATE_RANGE_TOO_LONG = 'dateRangeTooLong';
export const START_DATE_AFTER_END_DATE = 'startDateAfterEndDate';

export function dateRangeValidator(startField: string, endField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startControl = group.get(startField);
    const endControl = group.get(endField);

    if (!startControl || !endControl) return null;

    const startValue = startControl.value;
    const endValue = endControl.value;

    if (typeof startValue !== 'string' || typeof endValue !== 'string') {
      clearDateErrors(startControl, endControl);
      return null;
    }

    const startDate = new Date(`${startValue}T00:00:00`);
    const endDate = new Date(`${endValue}T00:00:00`);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      clearDateErrors(startControl, endControl);
      return null;
    }

    const startAfterEnd = startDate > endDate;
    const allowedEndDate = new Date(startDate);
    allowedEndDate.setFullYear(allowedEndDate.getFullYear() + 1);
    const rangeTooLong = endDate > allowedEndDate;
    const startOtherErrors = { ...(startControl.errors ?? {}) };
    const endOtherErrors = { ...(endControl.errors ?? {}) };
    delete startOtherErrors[START_DATE_AFTER_END_DATE];
    delete endOtherErrors[DATE_RANGE_TOO_LONG];

    startControl.setErrors(
      startAfterEnd
        ? {
            ...startOtherErrors,
            [START_DATE_AFTER_END_DATE]: true,
          }
        : Object.keys(startOtherErrors).length > 0
          ? startOtherErrors
          : null,
    );

    endControl.setErrors(
      rangeTooLong
        ? {
            ...endOtherErrors,
            [DATE_RANGE_TOO_LONG]: true,
          }
        : Object.keys(endOtherErrors).length > 0
          ? endOtherErrors
          : null,
    );
    return null;
  };
}

function clearDateErrors(startControl: AbstractControl, endControl: AbstractControl): void {
  const startErrors = { ...(startControl.errors ?? {}) };
  const endErrors = { ...(endControl.errors ?? {}) };
  delete startErrors[START_DATE_AFTER_END_DATE];
  delete endErrors[DATE_RANGE_TOO_LONG];

  startControl.setErrors(Object.keys(startErrors).length > 0 ? startErrors : null);
  endControl.setErrors(Object.keys(endErrors).length > 0 ? endErrors : null);
}
