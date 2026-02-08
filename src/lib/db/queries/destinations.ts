import { db, schema } from "..";
import { eq, like, and, lte } from "drizzle-orm";

export function getAllDestinations() {
  return db.select().from(schema.destinations).all();
}

export function getDestinationById(id: string) {
  return db
    .select()
    .from(schema.destinations)
    .where(eq(schema.destinations.id, id))
    .get();
}

export function searchDestinations(filters: {
  region?: string;
  category?: string;
  maxBudgetPerDay?: number;
  tags?: string[];
}) {
  const conditions = [];

  if (filters.region) {
    conditions.push(like(schema.destinations.region, `%${filters.region}%`));
  }
  if (filters.category) {
    conditions.push(eq(schema.destinations.category, filters.category));
  }
  if (filters.maxBudgetPerDay) {
    conditions.push(
      lte(schema.destinations.avgBudgetPerDay, filters.maxBudgetPerDay)
    );
  }

  const results = conditions.length
    ? db
        .select()
        .from(schema.destinations)
        .where(and(...conditions))
        .all()
    : db.select().from(schema.destinations).all();

  // Filter by tags in JS (since they're stored as JSON)
  if (filters.tags && filters.tags.length > 0) {
    return results.filter((d) => {
      const destTags: string[] = JSON.parse(d.tags);
      return filters.tags!.some((t) => destTags.includes(t));
    });
  }

  return results;
}

export function getSpotsByDestination(
  destinationId: string,
  type?: string
) {
  const conditions = [eq(schema.spots.destinationId, destinationId)];
  if (type) {
    conditions.push(eq(schema.spots.type, type));
  }
  return db
    .select()
    .from(schema.spots)
    .where(and(...conditions))
    .all();
}

export function getDestinationWithSpots(destinationId: string) {
  const destination = getDestinationById(destinationId);
  if (!destination) return null;

  const spots = getSpotsByDestination(destinationId);
  return { ...destination, spots };
}
