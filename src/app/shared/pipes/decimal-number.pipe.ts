import { Pipe, PipeTransform } from '@angular/core';
import { DECIMAL_FORMAT } from '../format/number-format';

/** Hours and money as the server sent them: Hebrew grouping, up to 2 decimals. */
@Pipe({ name: 'decimalNumber' })
export class DecimalNumberPipe implements PipeTransform {
  transform(value: number): string {
    return DECIMAL_FORMAT.format(value);
  }
}
