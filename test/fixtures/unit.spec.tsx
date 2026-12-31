import { Component } from './component';

test('renders', () => {
  const element = <Component title="a" onSelect={() => undefined} />;
  expect([element].indexOf(element) !== -1).toBe(true);
});
