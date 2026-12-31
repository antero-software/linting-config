import preview from '../.storybook/preview';

import { Component } from './component';

const meta = preview.meta({ component: Component, title: 'Group|Component' });

export const Primary = meta.story({ name: 'Primary' });

export const helper = 1;
