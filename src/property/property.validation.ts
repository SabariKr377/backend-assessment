import { z } from 'zod';

export const createPropertySchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  price: z.number().positive(),
  city: z.string().min(2),
  locality: z.string().optional(),
  propertyType: z.enum(['Apartment', 'Villa', 'Plot', 'IndependentHouse', 'Commercial']),
  listingType: z.enum(['Sale', 'Rent']),
  bedrooms: z.number().int().nonnegative(),
  bathrooms: z.number().int().nonnegative(),
  areaSqft: z.number().positive(),
});