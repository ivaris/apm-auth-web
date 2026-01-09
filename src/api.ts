import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource";
import { Airport, Country } from "./types";

export const client = generateClient<Schema>();

export const fetchAppData = async (): Promise<{ airports: Airport[]; countries: Country[] }> => {
  try {
    // Fetch data from DynamoDB using Amplify Data Client
    const [airportsRes, countriesRes] = await Promise.all([
      client.models.Airport.list({ limit: 2000 }),
      client.models.Country.list({ limit: 300 }),
    ]);

    const rawAirports = airportsRes.data;
    const rawCountries = countriesRes.data;

    const allowedCountryCodes = [
      "US",
      "CA",
      "GB",
      "AU",
      "IN",
      "CN",
      "NZ",
    ];

    const countries: Country[] = rawCountries
      .filter((c) => allowedCountryCodes.includes(c.code))
      .map((c) => ({ code: c.code, name: c.name }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const countryMap = new Map<string, string>();
    countries.forEach((c) => {
      countryMap.set(c.code, c.name);
    });

    const airports = rawAirports
      .filter((a) => {
        const isSmallOrMediumOrLarge = a.type === 'large_airport' || a.type === 'medium_airport' || a.type === 'small_airport';
        const hasSchedule = a.scheduledService === 'yes';
        const isInPilotCountries = countryMap.has(a.isoCountry);
        return isSmallOrMediumOrLarge && hasSchedule && isInPilotCountries;
      })
      .map((a) => ({
        code: a.iataCode || a.ident || "",
        name: a.name || "",
        city: a.municipality || "",
        country: countryMap.get(a.isoCountry) || a.isoCountry || "Unknown",
        countryCode: a.isoCountry || "",
        region: a.isoRegion || "",
      }))
      .filter((a) => a.code)
      .sort((a, b) => a.city.localeCompare(b.city));

    if (airports.length === 0) throw new Error('No airports found in DB');

    return { airports, countries };
  } catch (error) {
    console.warn("Error fetching airport data, using fallback:", error);
    return {
      airports: [
        { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'USA', countryCode: 'US', region: 'US-NY' },
        { code: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'UK', countryCode: 'GB', region: 'GB-ENG' },
        { code: 'SYD', name: 'Kingsford Smith', city: 'Sydney', country: 'Australia', countryCode: 'AU', region: 'AU-NSW' },
        { code: 'YYZ', name: 'Toronto Pearson', city: 'Toronto', country: 'Canada', countryCode: 'CA', region: 'CA-ON' },
        { code: 'DEL', name: 'Indira Gandhi International', city: 'New Delhi', country: 'India', countryCode: 'IN', region: 'IN-DL' },
        { code: 'PEK', name: 'Beijing Capital', city: 'Beijing', country: 'China', countryCode: 'CN', region: 'CN-BJ' },
        { code: 'AKL', name: 'Auckland Airport', city: 'Auckland', country: 'New Zealand', countryCode: 'NZ', region: 'NZ-AUK' },
      ],
      countries: [
        { code: 'US', name: 'United States' },
        { code: 'GB', name: 'United Kingdom' },
        { code: 'AU', name: 'Australia' },
      ],
    };
  }
};