import { NextRequest, NextResponse } from "next/server";
import {
  getDestinationWithSpots,
  searchDestinations,
} from "@/lib/db/queries/destinations";

function parseTags(tags: string): string[] {
  try {
    return JSON.parse(tags);
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const id = searchParams.get("id");
  if (id) {
    const destination = getDestinationWithSpots(id);
    if (!destination) {
      return NextResponse.json(
        { error: "Destination not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      ...destination,
      tags: parseTags(destination.tags),
      spots: destination.spots.map((s) => ({
        ...s,
        tags: parseTags(s.tags),
      })),
    });
  }

  const region = searchParams.get("region") || undefined;
  const category = searchParams.get("category") || undefined;
  const maxBudget = searchParams.get("maxBudget");
  const tags = searchParams.get("tags");

  const results = searchDestinations({
    region,
    category,
    maxBudgetPerDay: maxBudget ? parseInt(maxBudget) : undefined,
    tags: tags ? tags.split(",") : undefined,
  });

  const parsed = results.map((d) => ({
    ...d,
    tags: parseTags(d.tags),
  }));

  return NextResponse.json(parsed);
}
