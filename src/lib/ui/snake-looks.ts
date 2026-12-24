import blue from '#lib/assets/pixel/portrait-blue.svg';
import green from '#lib/assets/pixel/portrait-green.svg';
import pink from '#lib/assets/pixel/portrait-pink.svg';
import yellow from '#lib/assets/pixel/portrait-yellow.svg';

export type PixelColor = { light: string; main: string; dark: string };
export type SnakeLook = PixelColor & { text: string; portrait: string };

/** One per player, in the order of the match. */
export const snakeLooks: SnakeLook[] = [
	{ light: '#a8f05a', main: '#5fd13a', dark: '#2a8a3a', text: '#6be04a', portrait: green },
	{ light: '#fff08a', main: '#ffc93a', dark: '#c9861a', text: '#ffd23f', portrait: yellow },
	{ light: '#b0ecff', main: '#4cc4ff', dark: '#2079c9', text: '#5cc9ff', portrait: blue },
	{ light: '#ffc0de', main: '#ff72b8', dark: '#c23a8a', text: '#ff86c2', portrait: pink }
];

export const gold: PixelColor = { light: '#fff6a8', main: '#ffd23f', dark: '#ff951c' };
export const ice: PixelColor = { light: '#ffffff', main: '#c8f4ff', dark: '#5cc9ff' };
