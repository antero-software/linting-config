import { Component } from './component';

import { userEvent } from 'storybook/test';

const tag = String(1);

export default { component: Component, tags: [tag] };

export const Primary = {
  play: async () => {
    userEvent.click(document.body);
  },
};
