import type { Meta, StoryObj } from '@storybook/react';

import { Component } from './component';

const meta = { component: Component } satisfies Meta<typeof Component>;

export default meta;

export const Primary = {
  args: { title: 'a' },
  name: 'Primary',
} satisfies StoryObj<typeof meta>;

export const Secondary: StoryObj<typeof meta> = {};

Secondary.args = { ...Primary.args, title: 'b' };
Secondary.play = async (context) => {
  Primary.play(context);
};
