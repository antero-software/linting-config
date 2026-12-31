import { render } from 'unlisted-package';

import { helper } from './helper';

describe('helper', () => {
  it.only('trims', () => {
    expect(helper(' a ').length).toBe(1);
    expect(render).toBe(undefined);
  });

  it('trims', () => {
    helper('a');
  });
});
