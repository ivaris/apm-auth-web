import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../amplify/data/resource';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import Papa from 'papaparse';
// @ts-ignore
import outputs from '../amplify_outputs.json';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Amplify
Amplify.configure(outputs);

const client = generateClient<Schema>({
  authMode: 'apiKey',
});

interface CountryRow {
  id: string;
  code: string;
  name: string;
  continent: string;
  wikipedia_link: string;
  keywords: string;
}

interface AirportRow {
  id: string;
  ident: string;
  type: string;
  name: string;
  latitude_deg: string;
  longitude_deg: string;
  elevation_ft: string;
  continent: string;
  iso_country: string;
  iso_region: string;
  municipality: string;
  scheduled_service: string;
  icao_code: string;
  iata_code: string;
  gps_code: string;
  local_code: string;
  home_link: string;
  wikipedia_link: string;
  keywords: string;
}

async function loadCountries() {
  console.log('Loading countries...');
  const countriesPath = path.join(__dirname, '../assets/data/countries.csv');
  const csvData = fs.readFileSync(countriesPath, 'utf8');

  const parsed = Papa.parse<CountryRow>(csvData, {
    header: true,
    skipEmptyLines: true,
  });

  console.log(`Found ${parsed.data.length} countries`);

  let loaded = 0;
  for (const row of parsed.data) {
    try {
      await client.models.Country.create({
        code: row.code,
        name: row.name,
        continent: row.continent || '',
        wikipediaLink: row.wikipedia_link || '',
        keywords: row.keywords || '',
      });
      loaded++;
      if (loaded % 10 === 0) {
        console.log(`Loaded ${loaded} countries...`);
      }
    } catch (error) {
      console.error(`Error loading country ${row.code}:`, error);
    }
  }

  console.log(`✓ Loaded ${loaded} countries successfully`);
}

async function loadAirports() {
  console.log('Loading airports...');
  const airportsPath = path.join(__dirname, '../assets/data/airports.csv');
  const csvData = fs.readFileSync(airportsPath, 'utf8');

  const parsed = Papa.parse<AirportRow>(csvData, {
    header: true,
    skipEmptyLines: true,
  });

  console.log(`Found ${parsed.data.length} airports`);

  // Filter to only include:
  // 1. Large or medium airports
  // 2. With scheduled service
  // 3. With IATA codes (commercial airports)
  const commercialAirports = parsed.data.filter(row =>
    (row.type === 'large_airport' || row.type === 'medium_airport') &&
    row.scheduled_service === 'yes' &&
    row.iata_code &&
    row.iata_code.trim() !== ''
  );
  console.log(`Filtering to ${commercialAirports.length} large/medium airports with scheduled service and IATA codes`);

  let loaded = 0;
  for (const row of commercialAirports) {
    try {
      await client.models.Airport.create({
        ident: row.ident,
        type: row.type || '',
        name: row.name,
        latitudeDeg: parseFloat(row.latitude_deg) || 0,
        longitudeDeg: parseFloat(row.longitude_deg) || 0,
        elevationFt: parseInt(row.elevation_ft) || 0,
        continent: row.continent || '',
        isoCountry: row.iso_country,
        isoRegion: row.iso_region || '',
        municipality: row.municipality || '',
        scheduledService: row.scheduled_service || '',
        icaoCode: row.icao_code || '',
        iataCode: row.iata_code || '',
        gpsCode: row.gps_code || '',
        localCode: row.local_code || '',
        homeLink: row.home_link || '',
        wikipediaLink: row.wikipedia_link || '',
        keywords: row.keywords || '',
      });
      loaded++;
      if (loaded % 50 === 0) {
        console.log(`Loaded ${loaded} airports...`);
      }
    } catch (error) {
      console.error(`Error loading airport ${row.ident}:`, error);
    }
  }

  console.log(`✓ Loaded ${loaded} airports successfully`);
}

async function main() {
  console.log('Starting data load...\n');

  try {
    await loadCountries();
    console.log();
    await loadAirports();
    console.log('\n✓ Data load completed successfully!');
  } catch (error) {
    console.error('Error during data load:', error);
    process.exit(1);
  }
}

main();
