import { userEvent } from '@storybook/testing-library';

import { Component } from './component';

const meta = { title: 'Group|Component', component: Component };

export const primary = {
  name: 'primary',
  play: async () => {
    userEvent.click(document.body);
  },
};

export { meta };
