/* eslint-disable no-alert, no-console -- one of these is used */
console.log(1);
/* eslint-enable no-alert, no-console */
/* eslint-enable no-bitwise */

// eslint-disable-next-line
export const nothing = 1;

export const inline = 1; // eslint-disable-line no-bitwise, no-console

// eslint-disable-next-line some-plugin/not-a-rule
export const unknownRule = 1;

/* eslint no-bitwise: "off" */
export const configured = 1 | 2;
/* eslint-disable no-plusplus */
