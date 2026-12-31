const load = (): Promise<string> => Promise.resolve('a');

const assertLoaded = (value: string) => {
  expect(value).toBe('a');
};

describe('chains', () => {
  test('waits in different ways', async () => {
    const chained = load().then((value) => {
      expect(value).toBe('a');
    });
    const assigned = load().then((value) => {
      expect(value).toBe('b');
    });
    await chained.finally(() => undefined);
    let result;
    result = await assigned;
    return result;
  });

  test('calls on from the matcher', async () => {
    const value = load();
    await expect(value).resolves.toEqual(null).then(() => 1);
    expect(value).resolves.toBe('a').then(() => 1);
  });

  test('compares lengths', () => {
    const track = { length: '3:45' };
    expect(track.length).toBe('3:45');
    expect([1].length)['toBe'](1);
  });

  test.each`
    value
    ${'a'}
  `('is a template', ({ value }) => {
    assertLoaded(value);
  });

  expect(1).toBe(1);
});

expect(2).toBe(2);
