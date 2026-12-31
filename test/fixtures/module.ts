import { readFile } from 'node:fs/promises';
import { helper } from './helper';

interface Shape {
  sides: number;
}

enum Colour {
  Red = 'red',
  AlsoRed = 'red',
}

export type Point = { x: number; y: number };

// eslint-disable-next-line no-alert
export const notAlerting = 1;

// eslint-disable-next-line no-console
console.log('suppressed');

/* eslint-disable no-bitwise */
export const bitwise = 1 | 2;
/* eslint-enable no-bitwise */

export function area(shape: Shape, unused: string): number {
  if (shape.sides > 4) {
    function nested(value: any) {
      return value;
    }
    return nested(shape.sides);
  }
  const _ignored = 1;
  console.log(Colour.Red, name);
  return shape.sides + 'a'.length;
}

export class Keys {
  ['computed']() {
    return this;
  }
}

export const keys = { ['computed']: 1, helper, readFile };
