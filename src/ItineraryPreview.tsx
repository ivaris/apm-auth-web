import { Card, Heading, View, Text, Button } from "@aws-amplify/ui-react";
import { Airport } from "./types";

interface ItineraryPreviewProps {
  selectedSource?: Airport;
  selectedDest?: Airport;
  departureDate: string;
  returnDate: string;
  isReturnDateInvalid: boolean | string;
  isSameSourceDest: boolean;
  onNext: () => void;
}

export const ItineraryPreview = ({
  selectedSource,
  selectedDest,
  departureDate,
  returnDate,
  isReturnDateInvalid,
  isSameSourceDest,
  onNext,
}: ItineraryPreviewProps) => {
  if (!selectedSource && !selectedDest) return null;

  return (
    <Card>
      <Heading level={3}>Itinerary Preview</Heading>
      <View style={{ marginTop: '1rem' }}>
        {selectedSource && <Text><strong>Departure:</strong> {selectedSource.name} ({selectedSource.city}, {selectedSource.country}){departureDate && ` on ${departureDate}`}</Text>}
        {selectedSource && selectedDest && <Text style={{ textAlign: 'center', margin: '0.5rem 0' }}>⬇️ Flying to ⬇️</Text>}
        {selectedDest && <Text><strong>Arrival:</strong> {selectedDest.name} ({selectedDest.city}, {selectedDest.country}){returnDate && ` returning on ${returnDate}`}</Text>}
        
        {selectedSource && selectedDest && !isReturnDateInvalid && !isSameSourceDest && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "1rem" }}>
            <Button variation="primary" onClick={onNext} style={{ width: '100%' }}>Next: Passenger Details</Button>
          </div>
        )}
      </View>
    </Card>
  );
};