import { useState } from "react";
import { Card, Heading, Table, TableHead, TableRow, TableCell, TableBody, Button, View, Text } from "@aws-amplify/ui-react";

interface DraftItinerariesListProps {
  drafts: any[];
  allDrafts: any[];
  onEdit: (draft: any) => void;
  onDelete: (draft: any) => void;
}

export const DraftItinerariesList = ({ drafts, allDrafts, onEdit, onDelete }: DraftItinerariesListProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewingMatchesFor, setViewingMatchesFor] = useState<any | null>(null);
  const itemsPerPage = 5;

  const filteredDrafts = drafts.filter((draft) =>
    (draft.content?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
    (draft.status?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredDrafts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentDrafts = filteredDrafts.slice(startIndex, startIndex + itemsPerPage);

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const getMatches = (draft: any) => {
    return allDrafts.filter((d) => {
      if (d.id === draft.id) return false;
      if (d.status !== 'listed') return false;

      const sameRoute = d.sourceCode === draft.sourceCode && d.destCode === draft.destCode;
      const dateMatch = (d.departureDate && d.departureDate === draft.departureDate) || 
                        (d.returnDate && d.returnDate === draft.returnDate);

      return sameRoute && dateMatch;
    });
  };

  return (
    <Card>
      <Heading level={3}>Travel Companion Requests</Heading>
      {drafts.length === 0 ? (
        <Text marginTop="1rem" color="font.tertiary">No requests found. Create a new request to get started.</Text>
      ) : (
        <>
          <View marginTop="1rem">
            <input
              type="text"
              placeholder="Search requests..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{ width: "100%", padding: "0.5rem", borderRadius: "4px", border: "1px solid #ddd" }}
            />
          </View>

      <Table highlightOnHover variation="striped" marginTop="1rem">
        <TableHead>
          <TableRow>
            <TableCell as="th">Description</TableCell>
            <TableCell as="th">Status</TableCell>
            <TableCell as="th">Matches Found</TableCell>
            <TableCell as="th">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {currentDrafts.map((draft) => {
            const isSubmitted = draft.status === 'listed';
            const matches = getMatches(draft);
            const matchCount = matches.length;

            return (
            <TableRow key={draft.id}>
              <TableCell>{draft.content}</TableCell>
              <TableCell>{draft.status}</TableCell>
              <TableCell>
                {isSubmitted && matchCount > 0 ? (
                  <Button variation="link" onClick={() => setViewingMatchesFor(draft)} style={{ padding: 0, minWidth: "auto" }}>
                    {matchCount}
                  </Button>
                ) : (isSubmitted ? "0" : "-")}
              </TableCell>
              <TableCell>
                <View style={{ display: "flex", gap: "0.5rem" }}>
                  <Button size="small" onClick={() => onEdit(draft)} ariaLabel="Edit">
                    ✏️
                  </Button>
                  <Button size="small" onClick={() => onDelete(draft)} ariaLabel="Delete">
                    🗑️
                  </Button>
                </View>
              </TableCell>
            </TableRow>
          )})}
        </TableBody>
      </Table>
      {totalPages > 1 && (
        <View style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", marginTop: "1rem" }}>
          <Button size="small" onClick={handlePrev} disabled={currentPage === 1}>
            Previous
          </Button>
          <Text>
            Page {currentPage} of {totalPages}
          </Text>
          <Button size="small" onClick={handleNext} disabled={currentPage === totalPages}>
            Next
          </Button>
        </View>
      )}
        </>
      )}

      {viewingMatchesFor && (
        <View
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <Card style={{ width: "90%", maxWidth: "600px", maxHeight: "80vh", overflow: "auto", backgroundColor: "var(--amplify-colors-background-primary)" }}>
            <View style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <Heading level={4}>Matching Requests</Heading>
              <Button onClick={() => setViewingMatchesFor(null)} size="small">Close</Button>
            </View>
            {getMatches(viewingMatchesFor).map((m: any) => (
              <Card key={m.id} variation="outlined" style={{ marginBottom: "0.5rem" }}>
                <Text><strong>Passenger:</strong> {m.passengerName || 'Unknown'}</Text>
                <Text fontSize="0.9rem">{m.content}</Text>
                <Text fontSize="0.8rem" color="font.tertiary">Flight Legs: {m.flightLegs ? JSON.parse(m.flightLegs).length : 0}</Text>
              </Card>
            ))}
          </Card>
        </View>
      )}
    </Card>
  );
};