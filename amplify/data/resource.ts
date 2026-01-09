import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/*== STEP 1 ===============================================================
Define your data model with:
- Simple types (a.string(), a.integer(), etc.)
- Relationships (hasOne, hasMany, belongsTo)
- Custom identifiers (@primaryKey)
- Authorization rules

The schema is the contract between your frontend and backend.
=========================================================================*/
const schema = a.schema({
  Country: a
    .model({
      code: a.string().required(),
      name: a.string().required(),
      continent: a.string(),
      wikipediaLink: a.string(),
      keywords: a.string(),
    })
    .authorization(allow => [allow.authenticated().to(['read']), allow.owner()]),

  Airport: a
    .model({
      ident: a.string().required(),
      type: a.string(),
      name: a.string().required(),
      latitudeDeg: a.float(),
      longitudeDeg: a.float(),
      elevationFt: a.integer(),
      continent: a.string(),
      isoCountry: a.string().required(),
      isoRegion: a.string(),
      municipality: a.string(),
      scheduledService: a.string(),
      icaoCode: a.string(),
      iataCode: a.string(),
      gpsCode: a.string(),
      localCode: a.string(),
      homeLink: a.string(),
      wikipediaLink: a.string(),
      keywords: a.string(),
    })
    .authorization(allow => [allow.authenticated().to(['read']), allow.owner()]),

  Todo: a
    .model({
      content: a.string(),
      status: a.string(),
      sourceCode: a.string(),
      destCode: a.string(),
      departureDate: a.string(),
      returnDate: a.string(),
      flightLegs: a.string(),
      passengerName: a.string(),
      owner: a.string(),
    })
    .authorization(allow => [
      allow.owner(),
      allow.authenticated().to(['read']),
    ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
