import { Card, Heading, View, Text, Button, Table, TableHead, TableRow, TableCell, TableBody } from "@aws-amplify/ui-react";
import { Airport, FlightLeg } from "./types";

interface ReviewRequestProps {
  selectedSource?: Airport;
  selectedDest?: Airport;
  departureDate: string;
  returnDate: string;
  flightLegs: FlightLeg[];
  passengerName: string;
  onBack: () => void;
  onBookFlight: () => void;
  onStartCompanionTravel: () => void;
}

export const ReviewRequest = ({
  selectedSource,
  selectedDest,
  departureDate,
  returnDate,
  flightLegs,
  passengerName,
  onBack,
  onBookFlight,
  onStartCompanionTravel,
}: ReviewRequestProps) => {
  const renderLegsTable = (legs: FlightLeg[], title: string) => (
    <View marginTop="0.5rem">
      <Heading level={5}>{title}</Heading>
      <Table highlightOnHover variation="striped">
        <TableHead>
          <TableRow>
            <TableCell as="th">Flight No</TableCell>
            <TableCell as="th">Source</TableCell>
            <TableCell as="th">Dest</TableCell>
            <TableCell as="th">Dep Date</TableCell>
            <TableCell as="th">Dep Time</TableCell>
            <TableCell as="th">Arr Date</TableCell>
            <TableCell as="th">Arr Time</TableCell>
            <TableCell as="th">Duration</TableCell>
            <TableCell as="th">Seat</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {legs.map((leg, index) => (
            <TableRow key={index}>
              <TableCell>{leg.flightNumber}</TableCell>
              <TableCell>{leg.sourceCode}</TableCell>
              <TableCell>{leg.destCode}</TableCell>
              <TableCell>{leg.departureDate}</TableCell>
              <TableCell>{leg.departureTime}</TableCell>
              <TableCell>{leg.arrivalDate}</TableCell>
              <TableCell>{leg.arrivalTime}</TableCell>
              <TableCell>{leg.duration}</TableCell>
              <TableCell>{leg.seatPreference}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </View>
  );

  const departureLegs = flightLegs.filter(l => l.tripType === 'departure' || !l.tripType);
  const returnLegs = flightLegs.filter(l => l.tripType === 'return');

  return (
    <Card>
      <Heading level={3}>Review & Submit</Heading>
      
      <View marginTop="1rem">
        <Heading level={4}>Itinerary</Heading>
        <Text><strong>From:</strong> {selectedSource?.name} ({selectedSource?.code})</Text>
        <Text><strong>To:</strong> {selectedDest?.name} ({selectedDest?.code})</Text>
        <Text><strong>Departure:</strong> {departureDate}</Text>
        {returnDate && <Text><strong>Return:</strong> {returnDate}</Text>}
      </View>

      <View marginTop="1rem">
        <Heading level={4}>Passenger</Heading>
        <Text><strong>Name:</strong> {passengerName || 'N/A'}</Text>
      </View>

      <View marginTop="1rem">
        <Heading level={4}>Flight Legs</Heading>
        {flightLegs.length > 0 ? (
          <>
            {departureLegs.length > 0 && renderLegsTable(departureLegs, 'Departure Trip')}
            {returnLegs.length > 0 && renderLegsTable(returnLegs, 'Return Trip')}
          </>
        ) : (
          <Text>No flight legs added.</Text>
        )}
      </View>

      <View className="button-group">
        <Button onClick={onBack}>Back</Button>
        <View className="spacer" />
        <Button onClick={onBookFlight} variation="primary">Book Flight</Button>
        <Button onClick={onStartCompanionTravel}>Start Companion Travel</Button>
      </View>
    </Card>
  );
};