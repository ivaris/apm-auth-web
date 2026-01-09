import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// --- Configuration ---
// Replace these with your actual DynamoDB table names found in the AWS Console
// Example: 'Airport-pj6xyz...-NONE'
const AIRPORT_TABLE_NAME = process.env.AIRPORT_TABLE_NAME; 
const COUNTRY_TABLE_NAME = process.env.COUNTRY_TABLE_NAME;
const REGION = process.env.AWS_REGION || "us-east-1";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = new DynamoDBClient({ region: REGION });
const docClient = DynamoDBDocumentClient.from(client);

// Helper to parse CSV
const parseCSV = (text, type) => {
  const lines = text.split('\n').filter((line) => line.trim() !== '');
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());

  return lines.slice(1).map((line) => {
    const values = line.split(',');
    return headers.reduce((obj, header, index) => {
      const val = values[index]?.trim();
      
      if (type === 'airport') {
        // Map Airport CSV headers to Schema field names
        if (header === 'country_code') obj['isoCountry'] = val;
        else if (header === 'city') obj['municipality'] = val;
        else if (header === 'scheduled_service') obj['scheduledService'] = val;
        else if (header === 'iso_region') obj['isoRegion'] = val;
        else if (header === 'code') {
          obj['ident'] = val;
          obj['id'] = val; // Use code as ID
        } else {
          obj[header] = val;
        }
      } else {
        // Map Country CSV headers
        if (header === 'code') {
          obj['code'] = val;
          obj['id'] = val; // Use code as ID
        } else {
          obj[header] = val;
        }
      }
      return obj;
    }, {});
  });
};

// Helper to batch write to DynamoDB (Max 25 items per batch)
const batchWrite = async (tableName, items) => {
  if (!items.length) return;
  
  console.log(`Starting upload to ${tableName} (${items.length} items)...`);
  const chunks = [];
  for (let i = 0; i < items.length; i += 25) {
    chunks.push(items.slice(i, i + 25));
  }

  for (const chunk of chunks) {
    const command = new BatchWriteCommand({
      RequestItems: {
        [tableName]: chunk.map(item => ({
          PutRequest: { Item: item }
        }))
      }
    });
    try {
      await docClient.send(command);
      console.log(`  - Wrote batch of ${chunk.length} items.`);
    } catch (err) {
      console.error(`  - Error writing batch to ${tableName}:`, err.message);
    }
  }
  console.log(`Finished uploading to ${tableName}.\n`);
};

const run = async () => {
  try {
    // 1. Read CSV Files
    const airportsPath = path.join(__dirname, '../public/airports.csv');
    const countriesPath = path.join(__dirname, '../public/countries.csv');

    console.log("Reading CSV files...");
    const airportsData = parseCSV(fs.readFileSync(airportsPath, 'utf-8'), 'airport');
    const countriesData = parseCSV(fs.readFileSync(countriesPath, 'utf-8'), 'country');

    // 2. Save as JSON (as requested)
    fs.writeFileSync(path.join(__dirname, 'airports.json'), JSON.stringify(airportsData, null, 2));
    fs.writeFileSync(path.join(__dirname, 'countries.json'), JSON.stringify(countriesData, null, 2));
    console.log("Converted CSVs to JSON files in /scripts folder.\n");

    // 3. Load to DynamoDB
    if (!AIRPORT_TABLE_NAME || !COUNTRY_TABLE_NAME) {
      console.warn("⚠️  Skipping DynamoDB upload. Please set AIRPORT_TABLE_NAME and COUNTRY_TABLE_NAME environment variables.");
      return;
    }

    await batchWrite(COUNTRY_TABLE_NAME, countriesData);
    await batchWrite(AIRPORT_TABLE_NAME, airportsData);

  } catch (error) {
    console.error("Script failed:", error);
  }
};

run();