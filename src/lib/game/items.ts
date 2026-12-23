import type { Snake } from './match';

type ItemDefinition = {
	grows: boolean;
	onEaten: (eater: Snake) => void;
};

export type ItemKind = 'apple';

export const itemDefinitions: Record<ItemKind, ItemDefinition> = {
	apple: {
		grows: true,
		onEaten: (eater) => {
			eater.apples += 1;
		}
	}
};
