import { useState, useEffect } from "react";
import { View, Button, Heading, Table, TableHead, TableRow, TableCell, TableBody, Text } from "@aws-amplify/ui-react";
import { FlightLeg, Airport } from "./types";

interface PassengerDetailsFormProps {
  flightLegs: FlightLeg[];
  setFlightLegs: (val: FlightLeg[]) => void;
  passengerName: string;
  setPassengerName: (val: string) => void;
  onBack: () => void;
  onNext: () => void;
  selectedSource?: Airport;
  selectedDest?: Airport;
  departureDate: string;
  returnDate: string;
}

export const PassengerDetailsForm = ({
  flightLegs,
  setFlightLegs,
  passengerName,
  setPassengerName,
  onBack,
  onNext,
  selectedSource,
  selectedDest,
  departureDate,
  returnDate,
}: PassengerDetailsFormProps) => {
  const [newLeg, setNewLeg] = useState<FlightLeg>({
    flightNumber: '',
    sourceCode: '',
    destCode: '',
    departureDate: '',
    departureTime: '',
    arrivalDate: '',
    arrivalTime: '',
    seatPreference: '',
    tripType: 'departure'
  });
  const [error, setError] = useState<string | null>(null);

  const validateLeg = (leg: FlightLeg) => {
    if (leg.departureDate && leg.departureTime && leg.arrivalDate && leg.arrivalTime) {
      const dep = new Date(`${leg.departureDate}T${leg.departureTime}`);
      const arr = new Date(`${leg.arrivalDate}T${leg.arrivalTime}`);
      if (arr < dep) {
        return "Arrival time cannot be before departure time.";
      }
    }
    return null;
  };

  const addLeg = () => {
    if (newLeg.flightNumber && newLeg.sourceCode && newLeg.destCode) {
      const validationError = validateLeg(newLeg);
      if (validationError) {
        setError(validationError);
        return;
      }

      // Calculate duration
      let duration = '';
      if (newLeg.departureDate && newLeg.departureTime && newLeg.arrivalDate && newLeg.arrivalTime) {
        const start = new Date(`${newLeg.departureDate}T${newLeg.departureTime}`);
        const end = new Date(`${newLeg.arrivalDate}T${newLeg.arrivalTime}`);
        const diffMs = end.getTime() - start.getTime();
        if (diffMs >= 0) {
          const diffMins = Math.floor(diffMs / 60000);
          const hours = Math.floor(diffMins / 60);
          const mins = diffMins % 60;
          duration = `${hours}h ${mins}m`;
        }
      }

      setError(null);
      setFlightLegs([...flightLegs, { ...newLeg, duration }]);
      setNewLeg({ ...newLeg, flightNumber: '', sourceCode: '', destCode: '', departureDate: '', departureTime: '', arrivalDate: '', arrivalTime: '', seatPreference: '', duration: '' });
    }
  };

  const removeLeg = (index: number) => {
    const updated = [...flightLegs];
    updated.splice(index, 1);
    setFlightLegs(updated);
  };

  const handleNext = () => {
    if (flightLegs.length === 0) {
      setError("Please add at least one flight leg before proceeding.");
      return;
    }
    onNext();
  };

  // Helper to render a table of legs
  const renderLegsTable = (legs: FlightLeg[], type: 'departure' | 'return') => (
    <View marginBottom="1.5rem">
      <Heading level={4}>{type === 'departure' ? 'Departure Trip' : 'Return Trip'}</Heading>
      {legs.length > 0 ? (
        <Table highlightOnHover variation="striped" style={{ marginBottom: '1rem' }}>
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
              <TableCell as="th">Action</TableCell>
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
                <TableCell>
                  <Button size="small" onClick={() => {
                    // Find the actual index in the main array
                    const realIndex = flightLegs.indexOf(leg);
                    removeLeg(realIndex);
                  }}>Remove</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Text fontSize="0.9rem" color="font.tertiary" marginBottom="0.5rem">No legs added yet.</Text>
      )}
      
      {renderAddLegRow(type)}
    </View>
  );

  const renderAddLegRow = (type: 'departure' | 'return') => {
    // Auto-populate logic based on previous legs
    const currentTypeLegs = flightLegs.filter(l => l.tripType === type);
    const lastLeg = currentTypeLegs[currentTypeLegs.length - 1];
    
    // Determine default source and date
    let defaultSource = '';
    let defaultDate = '';

    if (type === 'departure') {
      if (currentTypeLegs.length === 0) {
        defaultSource = selectedSource?.code || '';
        defaultDate = departureDate;
      } else if (lastLeg) {
        defaultSource = lastLeg.destCode;
        defaultDate = lastLeg.departureDate;
      }
    } else {
      // Return trip
      if (currentTypeLegs.length === 0) {
        // Start from destination of the main trip
        const departureLegs = flightLegs.filter(l => l.tripType === 'departure');
        const lastDepartureLeg = departureLegs[departureLegs.length - 1];
        defaultSource = lastDepartureLeg ? lastDepartureLeg.destCode : (selectedDest?.code || '');
        defaultDate = returnDate;
      } else if (lastLeg) {
        defaultSource = lastLeg.destCode;
        defaultDate = lastLeg.departureDate;
      }
    }

    // Only update state if we are focusing on this section and fields are empty (simple heuristic)
    // Instead of complex effect, let's just use these defaults if the state is empty when rendering inputs
    // or use a button to "Pre-fill". 
    // Better: Use an effect to set the newLeg state when the type changes or legs change.
    
    return (
      <View>
        <Text fontSize="0.9rem" marginBottom="0.5rem">Add {type === 'departure' ? 'Departure' : 'Return'} Leg:</Text>
        <View className="form-row" style={{ alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <input placeholder="Flight No" value={newLeg.tripType === type ? newLeg.flightNumber : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, flightNumber: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <View style={{ flex: 1 }}>
            <input 
              placeholder="Source" 
              value={newLeg.tripType === type ? newLeg.sourceCode : ''} 
              onFocus={() => {
                if (newLeg.tripType !== type || !newLeg.sourceCode) {
                  setNewLeg(prev => ({ ...prev, tripType: type, sourceCode: defaultSource, departureDate: defaultDate || prev.departureDate }));
                }
              }}
              onChange={(e) => setNewLeg({...newLeg, tripType: type, sourceCode: e.target.value})} 
              style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} 
            />
          </View>
          <View style={{ flex: 1 }}>
            <input placeholder="Dest" value={newLeg.tripType === type ? newLeg.destCode : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, destCode: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <View style={{ flex: 1 }}>
            <input type="date" value={newLeg.tripType === type ? newLeg.departureDate : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, departureDate: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <View style={{ flex: 1 }}>
            <input type="time" value={newLeg.tripType === type ? newLeg.departureTime : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, departureTime: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <View style={{ flex: 1 }}>
            <input type="date" value={newLeg.tripType === type ? newLeg.arrivalDate : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, arrivalDate: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <View style={{ flex: 1 }}>
            <input type="time" value={newLeg.tripType === type ? newLeg.arrivalTime : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, arrivalTime: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <View style={{ flex: 1 }}>
            <input placeholder="Seat" value={newLeg.tripType === type ? newLeg.seatPreference : ''} onChange={(e) => setNewLeg({...newLeg, tripType: type, seatPreference: e.target.value})} style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }} />
          </View>
          <Button onClick={() => {
             if (newLeg.tripType !== type) {
                 // If user clicked add on a row they hadn't typed in, but maybe defaults were set?
                 // Just ensure tripType is correct
                 setNewLeg(prev => ({...prev, tripType: type}));
                 // We need to wait for state update or pass explicit type to addLeg? 
                 // Let's just update state and call addLeg in next render? No.
                 // Let's pass the leg to addLeg directly.
                 const legToAdd = { ...newLeg, tripType: type };
                 if (legToAdd.flightNumber && legToAdd.sourceCode && legToAdd.destCode) {
                    const validationError = validateLeg(legToAdd);
                    if (validationError) {
                      setError(validationError);
                      return;
                    }
                    setError(null);
                    setFlightLegs([...flightLegs, legToAdd]);
                    setNewLeg({ flightNumber: '', sourceCode: '', destCode: '', departureDate: '', departureTime: '', arrivalDate: '', arrivalTime: '', seatPreference: '', tripType: type });
                 }
             } else {
                 addLeg();
             }
          }}>Add</Button>
        </View>
      </View>
    );
  };

  const departureLegs = flightLegs.filter(l => l.tripType === 'departure' || !l.tripType); // Default to departure if undefined
  const returnLegs = flightLegs.filter(l => l.tripType === 'return');

  return (
    <View as="form" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <Heading level={3}>Flight & Passenger Details</Heading>
      
      <View>
        {renderLegsTable(departureLegs, 'departure')}
        
        {returnDate && (
          renderLegsTable(returnLegs, 'return')
        )}
      </View>

      <View>
        <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>Passenger Name</label>
        <input
          type="text"
          value={passengerName}
          onChange={(e) => setPassengerName(e.target.value)}
          placeholder="Full Name"
          style={{ width: "100%", padding: "0.75rem", borderRadius: "4px", border: "1px solid #ddd" }}
        />
      </View>

      {error && (
        <Text style={{ color: "red", fontSize: "0.9rem" }}>
          {error}
        </Text>
      )}

      <View className="button-group">
        <Button onClick={onBack}>Back</Button>
        <View className="spacer" />
        <Button onClick={handleNext} variation="primary">Next: Review</Button>
      </View>
    </View>
  );
};