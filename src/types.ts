export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  region: string;
}

export interface Country {
  code: string;
  name: string;
}

export interface FlightLeg {
  flightNumber: string;
  sourceCode: string;
  destCode: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  seatPreference: string;
  tripType: 'departure' | 'return';
  duration?: string;
}