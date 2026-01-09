import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import type { Schema } from '../amplify/data/resource';
// @ts-ignore
import outputs from '../amplify_outputs.json';

// Configure Amplify
Amplify.configure(outputs);

const client = generateClient<Schema>({
  authMode: 'apiKey',
});

async function clearCountries() {
  console.log('Clearing countries...');
  let deletedCount = 0;
  let nextToken: string | null | undefined = undefined;

  do {
    const response = await client.models.Country.list({
      limit: 1000,
      nextToken: nextToken as any,
    });

    for (const country of response.data) {
      try {
        await client.models.Country.delete({ id: country.id });
        deletedCount++;
        if (deletedCount % 50 === 0) {
          console.log(`Deleted ${deletedCount} countries...`);
        }
      } catch (error) {
        console.error(`Error deleting country ${country.code}:`, error);
      }
    }

    nextToken = response.nextToken;
  } while (nextToken);

  console.log(`✓ Deleted ${deletedCount} countries`);
}

async function clearAirports() {
  console.log('Clearing airports...');
  let deletedCount = 0;
  let nextToken: string | null | undefined = undefined;

  do {
    const response = await client.models.Airport.list({
      limit: 1000,
      nextToken: nextToken as any,
    });

    for (const airport of response.data) {
      try {
        await client.models.Airport.delete({ id: airport.id });
        deletedCount++;
        if (deletedCount % 100 === 0) {
          console.log(`Deleted ${deletedCount} airports...`);
        }
      } catch (error) {
        console.error(`Error deleting airport ${airport.ident}:`, error);
      }
    }

    nextToken = response.nextToken;
  } while (nextToken);

  console.log(`✓ Deleted ${deletedCount} airports`);
}

async function main() {
  console.log('Starting data cleanup...\n');

  try {
    await clearCountries();
    console.log();
    await clearAirports();
    console.log('\n✓ Data cleanup completed successfully!');
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
}

main();
