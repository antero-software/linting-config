import { StringSchema } from 'yup';
import * as yup from 'yup';

const first = yup.string();
const second: StringSchema = first;

export { second as 'a-second', first as 'b-first' };
