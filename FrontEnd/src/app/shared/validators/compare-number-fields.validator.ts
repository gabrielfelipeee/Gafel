import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { FormValidationErrorKey } from '../types/form-validation.types';

const NUMBER_COMPARISON_ERROR: FormValidationErrorKey = 'numberComparison';

const isValidNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export function compareNumberFieldsValidator(minField: string, maxField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const minControl = group.get(minField);
    const maxControl = group.get(maxField);

    if (!minControl || !maxControl) return null;

    const min: unknown = minControl.value;
    const max: unknown = maxControl.value;

    const hasError = isValidNumber(min) && isValidNumber(max) && min > max;

    const { [NUMBER_COMPARISON_ERROR]: previousError, ...otherErrors } = maxControl.errors ?? {};

    // nada a alterar: sem erro novo e sem erro antigo para limpar
    if (!hasError && !previousError) return null;

    const errors: ValidationErrors = hasError
      ? {
          ...otherErrors,
          [NUMBER_COMPARISON_ERROR]: {
            minField,
            maxField,
            actualValues: { [minField]: min, [maxField]: max },
          },
        }
      : otherErrors;

    maxControl.setErrors(Object.keys(errors).length > 0 ? errors : null);

    return null;
  };
}
