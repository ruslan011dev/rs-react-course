import type { Product } from '../types/shop';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const toProduct = (item: unknown): Product => {
  if (
    !isRecord(item) ||
    typeof item.id !== 'number' ||
    typeof item.title !== 'string' ||
    typeof item.price !== 'number' ||
    typeof item.image !== 'string' ||
    typeof item.description !== 'string' ||
    typeof item.category !== 'string'
  ) {
    throw new Error('Unexpected product shape');
  }
  return {
    id: item.id,
    title: item.title,
    price: item.price,
    image: item.image,
    description: item.description,
    category: item.category,
  };
};
