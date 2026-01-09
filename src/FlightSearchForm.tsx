import { View, Button, Text } from "@aws-amplify/ui-react";
import { Airport, Country } from "./types";

interface FlightSearchFormProps {
  countries: Country[];
  airports: Airport[];
  filteredSourceAirports: Airport[];
  filteredDestAirports: Airport[];
  sourceCountrySearch: string;
  setSourceCountrySearch: (val: string) => void;
  sourceCountry: string;
  setSourceCountry: (val: string) => void;
  setSourceCode: (val: string) => void;
  setSourceSearch: (val: string) => void;
  sourceSearch: string;
  sourceCode: string;
  destCode: string;
  setDestCode: (val: string) => void;
  setDestSearch: (val: string) => void;
  handleSwap: () => void;
  destCountrySearch: string;
  setDestCountrySearch: (val: string) => void;
  destCountry: string;
  setDestCountry: (val: string) => void;
  destSearch: string;
  departureDate: string;
  setDepartureDate: (val: string) => void;
  returnDate: string;
  setReturnDate: (val: string) => void;
  isReturnDateInvalid: boolean | string;
  isSameSourceDest: boolean;
}

export const FlightSearchForm = ({
  countries,
  airports,
  filteredSourceAirports,
  filteredDestAirports,
  sourceCountrySearch,
  setSourceCountrySearch,
  sourceCountry,
  setSourceCountry,
  setSourceCode,
  setSourceSearch,
  sourceSearch,
  sourceCode,
  destCode,
  setDestCode,
  setDestSearch,
  handleSwap,
  destCountrySearch,
  setDestCountrySearch,
  destCountry,
  setDestCountry,
  destSearch,
  departureDate,
  setDepartureDate,
  returnDate,
  setReturnDate,
  isReturnDateInvalid,
  isSameSourceDest,
}: FlightSearchFormProps) => {
  return (
    <View
      as="form"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
      }}
    >
      <View>
        <label htmlFor="source-country" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
          Source Country
        </label>
        <div style={{ position: "relative", marginBottom: "1rem" }}>
          <input
            id="source-country"
            list="source-country-list"
            type="text"
            placeholder="Select or type country..."
            value={sourceCountrySearch}
            onChange={(e) => {
              const val = e.target.value;
              setSourceCountrySearch(val);
              const match = countries.find((c) => c.name === val);
              const newCode = match ? match.code : '';
              if (newCode !== sourceCountry) {
                setSourceCountry(newCode);
                setSourceCode('');
                setSourceSearch('');
              }
            }}
            style={{ width: "100%", padding: "0.75rem", paddingRight: "2rem", fontSize: "1rem", borderRadius: "4px", border: "1px solid #ddd", backgroundColor: "white" }}
          />
          <datalist id="source-country-list">
            {countries.map((c) => (
              <option key={c.code} value={c.name} />
            ))}
          </datalist>
          {sourceCountrySearch && (
            <button type="button" onClick={() => { setSourceCountrySearch(""); setSourceCountry(""); setSourceCode(""); setSourceSearch(""); }} style={{ position: "absolute", right: "0.5rem", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", color: "#999", fontSize: "1.2rem", cursor: "pointer", padding: 0, minWidth: "auto" }} aria-label="Clear country">
              &times;
            </button>
          )}
        </div>

        <label htmlFor="source" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
          Source Airport
        </label>
        <div style={{ position: "relative", marginBottom: "0.5rem" }}>
          <input
            id="source"
            list="source-list"
            type="text"
            placeholder="Select or type to search..."
            value={sourceSearch}
            onChange={(e) => {
              const val = e.target.value;
              setSourceSearch(val);
              const match = airports.find((a) => `${a.city} (${a.code})` === val);
              const newCode = match ? match.code : '';
              setSourceCode(newCode);
              if (newCode && newCode === destCode) {
                setDestCode('');
                setDestSearch('');
              }
            }}
            style={{ width: "100%", padding: "0.5rem", paddingRight: "2rem", borderRadius: "4px", border: "1px solid #ddd" }}
          />
          <datalist id="source-list">
            {filteredSourceAirports.map((airport) => (
              <option key={airport.code} value={`${airport.city} (${airport.code})`}>
                {airport.name}
              </option>
            ))}
          </datalist>
          {sourceSearch && (
            <button type="button" onClick={() => { setSourceSearch(""); setSourceCode(""); }} style={{ position: "absolute", right: "0.5rem", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", color: "#999", fontSize: "1.2rem", cursor: "pointer", padding: 0, minWidth: "auto" }} aria-label="Clear search">
              &times;
            </button>
          )}
        </div>
      </View>

      <Button onClick={handleSwap} style={{ alignSelf: 'center' }} aria-label="Swap source and destination">
        ⇅ Swap
      </Button>

      <View>
        <label htmlFor="dest-country" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
          Destination Country
        </label>
        <div style={{ position: "relative", marginBottom: "1rem" }}>
          <input
            id="dest-country"
            list="dest-country-list"
            type="text"
            placeholder="Select or type country..."
            value={destCountrySearch}
            onChange={(e) => {
              const val = e.target.value;
              setDestCountrySearch(val);
              const match = countries.find((c) => c.name === val);
              const newCode = match ? match.code : '';
              if (newCode !== destCountry) {
                setDestCountry(newCode);
                setDestCode('');
                setDestSearch('');
              }
            }}
            style={{ width: "100%", padding: "0.75rem", paddingRight: "2rem", fontSize: "1rem", borderRadius: "4px", border: "1px solid #ddd", backgroundColor: "white" }}
          />
          <datalist id="dest-country-list">
            {countries.map((c) => (
              <option key={c.code} value={c.name} />
            ))}
          </datalist>
          {destCountrySearch && (
            <button type="button" onClick={() => { setDestCountrySearch(""); setDestCountry(""); setDestCode(""); setDestSearch(""); }} style={{ position: "absolute", right: "0.5rem", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", color: "#999", fontSize: "1.2rem", cursor: "pointer", padding: 0, minWidth: "auto" }} aria-label="Clear country">
              &times;
            </button>
          )}
        </div>

        <label htmlFor="destination" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
          Destination Airport
        </label>
        <div style={{ position: "relative", marginBottom: "0.5rem" }}>
          <input
            id="destination"
            list="dest-list"
            type="text"
            placeholder="Select or type to search..."
            value={destSearch}
            onChange={(e) => {
              const val = e.target.value;
              setDestSearch(val);
              const match = airports.find((a) => `${a.city} (${a.code})` === val);
              setDestCode(match ? match.code : '');
            }}
            disabled={!sourceCode}
            style={{ width: "100%", padding: "0.5rem", paddingRight: "2rem", borderRadius: "4px", border: "1px solid #ddd" }}
          />
          <datalist id="dest-list">
            {filteredDestAirports.map((airport) => (
              <option key={airport.code} value={`${airport.city} (${airport.code})`} disabled={airport.code === sourceCode}>
                {airport.name}
              </option>
            ))}
          </datalist>
          {destSearch && (
            <button type="button" onClick={() => { setDestSearch(""); setDestCode(""); }} style={{ position: "absolute", right: "0.5rem", top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", color: "#999", fontSize: "1.2rem", cursor: "pointer", padding: 0, minWidth: "auto" }} aria-label="Clear search">
              &times;
            </button>
          )}
        </div>
      </View>

      <View className="form-row">
        <View style={{ flex: 1 }}>
          <label htmlFor="departure-date" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
            Departure Date
          </label>
          <input
            type="date"
            id="departure-date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            style={{ width: "100%", padding: "0.75rem", fontSize: "1rem", borderRadius: "4px", border: "1px solid #ddd", backgroundColor: "white" }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <label htmlFor="return-date" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>
            Return Date
          </label>
          <input
            type="date"
            id="return-date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            style={{ width: "100%", padding: "0.75rem", fontSize: "1rem", borderRadius: "4px", border: "1px solid #ddd", backgroundColor: "white" }}
          />
        </View>
      </View>

      {isReturnDateInvalid && (
        <Text style={{ color: "red", fontSize: "0.9rem" }}>
          Return date cannot be before departure date.
        </Text>
      )}

      {isSameSourceDest && (
        <Text style={{ color: "red", fontSize: "0.9rem" }}>
          Destination cannot be the same as source.
        </Text>
      )}
    </View>
  );
};