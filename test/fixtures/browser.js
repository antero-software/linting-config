/* global Temporal */

export const pattern = new URLPattern({ pathname: '/' });
export const cache = applicationCache;
export const amount = new Intl.NumberFormat('en-AU');
export const now = Temporal.Now;

navigation = null;
OffscreenCanvas = null;
