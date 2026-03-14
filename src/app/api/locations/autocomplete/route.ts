import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_APIFY_ACTOR_ID = 'thescrappa~google-maps-autocomplete-scraper';

interface ApifySuggestion {
  main_text?: string;
  description?: string;
  place_name?: string;
  formatted_address?: string;
  type?: string;
  country?: string;
}

function mapSuggestion(item: ApifySuggestion) {
  const label =
    item.main_text ??
    item.description ??
    item.place_name ??
    item.formatted_address;

  if (!label) {
    return null;
  }

  return {
    label,
    secondary:
      item.description && item.description !== label
        ? item.description
        : item.formatted_address && item.formatted_address !== label
          ? item.formatted_address
          : item.country ?? null,
    type: item.type ?? null,
  };
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim() ?? '';

  if (query.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return NextResponse.json({ suggestions: [], configured: false });
  }

  const actorId =
    process.env.APIFY_LOCATION_ACTOR_ID ?? DEFAULT_APIFY_ACTOR_ID;

  const response = await fetch(
    `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?format=json&clean=true`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
      cache: 'no-store',
    },
  );

  if (!response.ok) {
    return NextResponse.json(
      { suggestions: [], configured: true },
      { status: 502 },
    );
  }

  const payload = (await response.json()) as ApifySuggestion[];
  const suggestions = payload
    .map(mapSuggestion)
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .slice(0, 6);

  return NextResponse.json({ suggestions, configured: true });
}
