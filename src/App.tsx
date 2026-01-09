import { useEffect, useState } from "react";
import {
  Authenticator,
  Button,
  Heading,
  View,
  Card,
  Text,
  Alert,
  Loader,
} from "@aws-amplify/ui-react";
import { Amplify } from "aws-amplify";
import { getCurrentUser } from 'aws-amplify/auth';
import "@aws-amplify/ui-react/styles.css";
import "./App.css";
import { Airport, Country, FlightLeg } from "./types";
import { client, fetchAppData } from "./api";
import { FlightSearchForm } from "./FlightSearchForm";
import { DraftItinerariesList } from "./DraftItinerariesList";
import { PassengerDetailsForm } from "./PassengerDetailsForm";
import { UserProfile } from "./UserProfile";
import { ReviewRequest } from "./ReviewRequest";

const components = {
  Header() {
    return (
      <View textAlign="center" padding="1rem">
        <Heading level={3}>Travel Companion</Heading>
      </View>
    );
  },
  Footer() {
    return (
      <View textAlign="center" padding="1rem">
        <Text fontSize="0.75rem">&copy; {new Date().getFullYear()} Travel Companion App</Text>
      </View>
    );
  },
};

function App() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sourceCode, setSourceCode] = useState<string>('');
  const [destCode, setDestCode] = useState<string>('');
  const [sourceCountry, setSourceCountry] = useState<string>('');
  const [destCountry, setDestCountry] = useState<string>('');
  const [sourceSearch, setSourceSearch] = useState<string>('');
  const [destSearch, setDestSearch] = useState<string>('');
  const [sourceCountrySearch, setSourceCountrySearch] = useState<string>('');
  const [destCountrySearch, setDestCountrySearch] = useState<string>('');
  const [departureDate, setDepartureDate] = useState<string>('');
  const [returnDate, setReturnDate] = useState<string>('');
  const [drafts, setDrafts] = useState<any[]>([]);
  const [allDrafts, setAllDrafts] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentView, setCurrentView] = useState<'list' | 'create' | 'profile'>('list');
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [flightLegs, setFlightLegs] = useState<FlightLeg[]>([]);
  const [passengerName, setPassengerName] = useState('');
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      const stored = localStorage.getItem("app-theme");
      if (stored === "light" || stored === "dark") return stored;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    return "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("app-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    getCurrentUser().then(setCurrentUser).catch(() => {});
  }, []);

  const fetchDrafts = async () => {
    const { data: items } = await client.models.Todo.list();
    setAllDrafts(items);
  };

  useEffect(() => {
    if (currentUser && allDrafts) {
      setDrafts(allDrafts.filter(d => d.owner === currentUser.userId || d.owner === currentUser.username));
    }
  }, [allDrafts, currentUser]);

  useEffect(() => {
    if (!isConfigured) return;
    const loadData = async () => {
      try {
        const { airports, countries } = await fetchAppData();
        setAirports(airports);
        setCountries(countries);
        await fetchDrafts();
      } catch (error) {
        console.error("Failed to load airports", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [isConfigured]);

  const handleSwap = () => {
    setSourceCode(destCode);
    setDestCode(sourceCode);
    setSourceCountry(destCountry);
    setDestCountry(sourceCountry);
    setSourceSearch(destSearch);
    setDestSearch(sourceSearch);
    setSourceCountrySearch(destCountrySearch);
    setDestCountrySearch(sourceCountrySearch);
  };

  const handleReset = () => {
    setSourceCode('');
    setDestCode('');
    setSourceCountry('');
    setDestCountry('');
    setSourceSearch('');
    setDestSearch('');
    setSourceCountrySearch('');
    setDestCountrySearch('');
    setDepartureDate('');
    setReturnDate('');
    setEditingDraftId(null);
    setStep(1);
    setFlightLegs([]);
    setPassengerName('');
  };

  const selectedSource = airports.find((a) => a.code === sourceCode);
  const selectedDest = airports.find((a) => a.code === destCode);

  const filteredSourceAirports = airports.filter((a) => {
    const matchesCountry = sourceCountry ? a.countryCode === sourceCountry : true;
    const matchesSearch = sourceSearch
      ? a.city.toLowerCase().includes(sourceSearch.toLowerCase()) ||
        a.code.toLowerCase().includes(sourceSearch.toLowerCase()) ||
        a.name.toLowerCase().includes(sourceSearch.toLowerCase()) ||
        a.region.toLowerCase().includes(sourceSearch.toLowerCase()) ||
        `${a.city} (${a.code})`.toLowerCase().includes(sourceSearch.toLowerCase())
      : true;
    return matchesCountry && matchesSearch;
  });

  const filteredDestAirports = airports.filter((a) => {
    const matchesCountry = destCountry ? a.countryCode === destCountry : true;
    const matchesSearch = destSearch
      ? a.city.toLowerCase().includes(destSearch.toLowerCase()) ||
        a.code.toLowerCase().includes(destSearch.toLowerCase()) ||
        a.name.toLowerCase().includes(destSearch.toLowerCase()) ||
        a.region.toLowerCase().includes(destSearch.toLowerCase()) ||
        `${a.city} (${a.code})`.toLowerCase().includes(destSearch.toLowerCase())
      : true;
    return matchesCountry && matchesSearch;
  });

  const isReturnDateInvalid = departureDate && returnDate && new Date(returnDate) < new Date(departureDate);
  const isSameSourceDest = sourceCode && destCode && sourceCode === destCode;

  const saveRequest = async (status: string) => {
    if (!selectedSource || !selectedDest || isSameSourceDest || !currentUser) return;

    const isDuplicate = drafts.some(d => 
      d.id !== editingDraftId &&
      d.sourceCode === selectedSource.code &&
      d.destCode === selectedDest.code &&
      d.departureDate === departureDate &&
      (d.returnDate || '') === (returnDate || '')
    );

    if (isDuplicate) {
      alert("A request with these details already exists.");
      return;
    }

    const content = `Flight from ${selectedSource.name} (${selectedSource.code}) to ${selectedDest.name} (${selectedDest.code})` +
      (departureDate ? ` departing ${departureDate}` : '') +
      (returnDate ? ` returning ${returnDate}` : '');

    const payload = {
      content,
      status,
      sourceCode: selectedSource.code,
      destCode: selectedDest.code,
      departureDate,
      returnDate,
      flightLegs: JSON.stringify(flightLegs),
      passengerName,
      owner: currentUser.userId,
    };

    try {
      if (editingDraftId) {
        await client.models.Todo.update({ id: editingDraftId, ...payload });
        alert(status === "listed" ? "Request updated!" : "Draft updated!");
      } else {
        await client.models.Todo.create(payload);
        alert(status === "listed" ? "Flight booked! Itinerary saved." : "Companion Travel Draft captured!");
      }
      fetchDrafts();
      setCurrentView('list');
      handleReset();
    } catch (e) {
      console.error("Error saving request:", e);
    }
  };

  const handleBookFlight = () => saveRequest("listed");
  const handleStartCompanionTravel = () => saveRequest("new");

  const handleEditDraft = (draft: any) => {
    setEditingDraftId(draft.id);
    
    // Populate simple fields
    setSourceCode(draft.sourceCode || '');
    setDestCode(draft.destCode || '');
    setDepartureDate(draft.departureDate || '');
    setReturnDate(draft.returnDate || '');
    try {
      setFlightLegs(draft.flightLegs ? JSON.parse(draft.flightLegs) : []);
    } catch (e) {
      setFlightLegs([]);
    }
    setPassengerName(draft.passengerName || '');

    // Populate derived fields (search text, countries) based on codes
    const source = airports.find(a => a.code === draft.sourceCode);
    if (source) {
      setSourceCountry(source.countryCode);
      setSourceSearch(`${source.city} (${source.code})`);
      const c = countries.find(c => c.code === source.countryCode);
      if (c) setSourceCountrySearch(c.name);
    }

    const dest = airports.find(a => a.code === draft.destCode);
    if (dest) {
      setDestCountry(dest.countryCode);
      setDestSearch(`${dest.city} (${dest.code})`);
      const c = countries.find(c => c.code === dest.countryCode);
      if (c) setDestCountrySearch(c.name);
    }

    setCurrentView('create');
    setStep(1);
  };

  const handleDeleteDraft = async (draft: any) => {
    if (window.confirm("Are you sure you want to delete this request?")) {
      try {
        await client.models.Todo.delete({ id: draft.id });
        fetchDrafts();
      } catch (e) {
        console.error("Error deleting draft:", e);
      }
    }
  };

  useEffect(() => {
    // Try to load Amplify configuration
    const loadAmplifyConfig = async () => {
      try {
        const outputs = await import("../amplify_outputs.json");
        Amplify.configure(outputs.default);
        const domain = (outputs.default as any)?.auth?.oauth?.domain;
        if (domain) {
          console.log("ACTION REQUIRED: Add this URL to 'Authorized redirect URIs' in Google Cloud Console:");
          console.log(`https://${domain}/oauth2/idpresponse`);
        }
        setIsConfigured(true);
      } catch (error) {
        console.warn("Amplify not configured. Run 'npm run amplify-sandbox' first.");
      }
    };

    loadAmplifyConfig();
  }, []);

  if (!isConfigured) {
    return (
      <main>
        <View className="app-container">
          <Card>
            <Heading level={1}>Setup Required</Heading>
            <Alert variation="warning" heading="Amplify Sandbox Not Running">
              <Text>
                To use this app, you need to start the Amplify sandbox first.
              </Text>
              <Text marginTop="1rem">
                <strong>Run this command in a separate terminal:</strong>
              </Text>
              <View
                as="pre"
                padding="1rem"
                backgroundColor="var(--amplify-colors-background-secondary)"
                borderRadius="4px"
                marginTop="0.5rem"
              >
                <code>npm run amplify-sandbox</code>
              </View>
              <Text marginTop="1rem">
                Once the sandbox is running and generates the{" "}
                <code>amplify_outputs.json</code> file, refresh this page.
              </Text>
            </Alert>
          </Card>
        </View>
      </main>
    );
  }

  return (
    <Authenticator socialProviders={['google']} components={components}>
      {({ signOut }) => (
        <main>
          <View className="app-container">
            <Card style={{ position: 'relative' }}>
              <Heading level={1}>Travel Companion</Heading>
              <View style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Button onClick={() => setCurrentView('profile')} size="small">
                  Profile
                </Button>
                <Button onClick={toggleTheme} size="small">
                  {theme === 'light' ? '🌙' : '☀️'}
                </Button>
                <Button onClick={signOut} variation="link">Sign out</Button>
              </View>
            </Card>

            {loading ? (
              <Card style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "3rem" }}>
                <Loader size="large" />
                <Text marginTop="1rem">Loading airports and countries...</Text>
              </Card>
            ) : (
              <>
                {currentView === 'profile' && (
                  <UserProfile onBack={() => setCurrentView('list')} />
                )}

                {currentView === 'list' && (
                  <View>
                    <View style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                      <Button variation="primary" onClick={() => {
                        handleReset();
                        setCurrentView('create');
                      }}>
                        Create New Request
                      </Button>
                    </View>
                    <DraftItinerariesList drafts={drafts} allDrafts={allDrafts} onEdit={handleEditDraft} onDelete={handleDeleteDraft} />
                  </View>
                )}

                {currentView === 'create' && (
                  <View>
                    <Button variation="link" onClick={() => setCurrentView('list')} style={{ marginBottom: '1rem', paddingLeft: 0 }}>
                      &larr; Back to Requests
                    </Button>
                    {step === 1 && (
                      <>
                        <Card>
                          <FlightSearchForm
                            countries={countries}
                            airports={airports}
                            filteredSourceAirports={filteredSourceAirports}
                            filteredDestAirports={filteredDestAirports}
                            sourceCountrySearch={sourceCountrySearch}
                            setSourceCountrySearch={setSourceCountrySearch}
                            sourceCountry={sourceCountry}
                            setSourceCountry={setSourceCountry}
                            setSourceCode={setSourceCode}
                            setSourceSearch={setSourceSearch}
                            sourceSearch={sourceSearch}
                            sourceCode={sourceCode}
                            destCode={destCode}
                            setDestCode={setDestCode}
                            setDestSearch={setDestSearch}
                            handleSwap={handleSwap}
                            destCountrySearch={destCountrySearch}
                            setDestCountrySearch={setDestCountrySearch}
                            destCountry={destCountry}
                            setDestCountry={setDestCountry}
                            destSearch={destSearch}
                            departureDate={departureDate}
                            setDepartureDate={setDepartureDate}
                            returnDate={returnDate}
                            setReturnDate={setReturnDate}
                            isReturnDateInvalid={isReturnDateInvalid}
                            isSameSourceDest={isSameSourceDest}
                          />
                        </Card>
                        <View style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1rem" }}>
                          <Button onClick={handleReset}>Reset All</Button>
                          {selectedSource && selectedDest && !isReturnDateInvalid && !isSameSourceDest && (
                            <Button variation="primary" onClick={() => setStep(2)}>Next: Passenger Details</Button>
                          )}
                        </View>
                      </>
                    )}
                    {step === 2 && (
                      <Card>
                        <PassengerDetailsForm
                          flightLegs={flightLegs}
                          setFlightLegs={setFlightLegs}
                          passengerName={passengerName}
                          setPassengerName={setPassengerName}
                          onBack={() => setStep(1)}
                          onNext={() => setStep(3)}
                          selectedSource={selectedSource}
                          selectedDest={selectedDest}
                          departureDate={departureDate}
                          returnDate={returnDate}
                        />
                      </Card>
                    )}
                    {step === 3 && (
                      <ReviewRequest
                        selectedSource={selectedSource}
                        selectedDest={selectedDest}
                        departureDate={departureDate}
                        returnDate={returnDate}
                        flightLegs={flightLegs}
                        passengerName={passengerName}
                        onBack={() => setStep(2)}
                        onBookFlight={handleBookFlight}
                        onStartCompanionTravel={handleStartCompanionTravel}
                      />
                    )}
                  </View>
                )}
              </>
            )}
          </View>
          <View as="footer" className="app-footer">
            <Text>&copy; {new Date().getFullYear()} Travel Companion App. All rights reserved.</Text>
          </View>
        </main>
      )}
    </Authenticator>
  );
}

export default App;
