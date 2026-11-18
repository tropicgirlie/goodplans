import { ui } from "../i18n/core";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  MapPin,
  Star,
  Ticket,
} from "lucide-react";
import { activityCategories } from "../../shared/recommendations";
import { findVenues } from "../lib/goodPlansApi";

const venues = [
  {
    id: "fumbally", category: "dinner-out",
    name: "The Fumbally",
    address: "Fumbally Lane, Dublin 8",
    kind: "Long-table lunch",
    fit: "Easy for a mixed group",
    color: "coral",
  },
  {
    id: "lighthouse", category: "cinema",
    name: "Light House Cinema",
    address: "Market Square, Smithfield, Dublin 7",
    kind: "Small-screen evening",
    fit: "A good one-to-one plan",
    color: "blue",
  },
  {
    id: "hightlanes", category: "gallery",
    name: "Hugh Lane Gallery",
    address: "Parnell Square North, Dublin 1",
    kind: "Gallery late",
    fit: "Start here, decide later",
    color: "olive",
  },
  {
    id: "howth", category: "outdoor-walk",
    name: "Howth Harbour",
    address: "Howth, Co. Dublin",
    kind: "A day out of town",
    fit: "Best when everyone wants fresh air",
    color: "orange",
  },
];

export default function GoogleMapsExplorer({
  city = "Dublin",
  country,
  activity,
  activityLabel = activity,
  onSelectVenue,
}) {
  const [selectedVenue, setSelectedVenue] = useState(venues[0]);
  const [shortlist, setShortlist] = useState(venues);
  const [source, setSource] = useState("demo");
  const [loadedMap, setLoadedMap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setLoadedMap(null);
    setShortlist([]); setSelectedVenue(null);
    const fallback = city.toLowerCase() === "dublin" ? venues.filter(venue => !activity || activityCategories(activity).includes(venue.category)) : [];

    findVenues({ city, country, activity, limit: 4 })
      .then((result) => {
        if (!active) return;
        const prepared = (result.venues?.length ? result.venues : fallback)
          .slice(0, 4)
          .map((venue, index) => ({
            ...venue,
            ...(venue.venue || {}),
            id: venue.id || `venue-${index}`,
            color:
              venue.color || ["coral", "blue", "olive", "orange"][index % 4],
            kind: venue.kind || "A good local option",
            fit: venue.explanation || venue.fit || "A considered local fit",
          }));
        setShortlist(prepared);
        setSelectedVenue(prepared[0] || null);
        setSource(result.venues?.length ? result.source : "demo");
      })
      .catch(() => {
        if (active) {
          setShortlist(fallback);
          setSelectedVenue(fallback[0] || null);
          setError("We couldn’t refresh venue ideas. Any options shown are an illustrative shortlist.");
          setSource("demo");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
    };
  }, [city, country, activity]);

  return (
    <section className="maps-section" id="map" aria-labelledby="maps-title">
      <div className="maps-intro">
        <h2 id="maps-title">{ui("Let the city")} {ui("join the plan.")}</h2>
        <div>
          <p>{ui("Choose a place for your outing and add it to your plan.")}</p>
          <span className="maps-note">
            <MapPin aria-hidden="true" /> {city}{ui(" ideas ")}{ui(activity ? `for ${activityLabel}` : "")} ·{" "}
            {ui(source === "google_places" ? "live venue search" : "starter shortlist")}
          </span>
        </div>
      </div>
      <div className="maps-board" aria-busy={loading}>
        {loading && <p className="maps-status" role="status">{ui("Finding a starter shortlist…")}</p>}
        {error && <p className="maps-status" role="alert">{ui(error)}</p>}
        {!loading && !shortlist.length && <p className="maps-status">{ui("No starter venues match this activity in ")}{city}{ui(" yet. You can choose your own venue in a draft.")}</p>}
        {selectedVenue && <>
          <div className="venue-list" role="group" aria-label={ui("Choose a venue")}>
            {shortlist.map((venue, index) => (
              <button
                key={venue.id}
                type="button"
                className={`venue-row ${selectedVenue.id === venue.id ? "active" : ""}`}
                aria-pressed={selectedVenue.id === venue.id}
                onClick={() => { setSelectedVenue(venue); setLoadedMap(null); }}
              >
                <span className={`venue-number ${venue.color}`}>
                  0{ui(index + 1)}
                </span>
                <span className="venue-copy">
                  <b>{venue.name}</b>
                  <small>{ui(venue.kind)}</small>
                </span>
                <span className="venue-arrow">
                  <ArrowUpRight />
                </span>
              </button>
            ))}
          </div>
          {loadedMap === selectedVenue.id && <div className="map-stage">
            <iframe
              title={ui(`Google Map for ${selectedVenue.name}`)}
              src={`https://maps.google.com/maps?q=${encodeURIComponent([selectedVenue.name, selectedVenue.address].filter(Boolean).join(", "))}&z=14&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>}
          <div className="map-details">
            <div className="map-place-card">
              <div className={`place-pin ${selectedVenue.color}`}>
                <MapPin />
              </div>
              <div>
                <span>{ui(selectedVenue.kind)}</span>
                <h3>{selectedVenue.name}</h3>
                <p>{selectedVenue.address}</p>
                <b>
                  <Star /> {ui(selectedVenue.fit)}
                </b>
              </div>
              <button type="button" className="primary map-add-venue" onClick={() => onSelectVenue?.(selectedVenue)}>
                <CalendarDays />{ui(" Add to the plan")}</button>
            </div>
            {loadedMap !== selectedVenue.id && (
              <div className="map-placeholder">
                <button type="button" className="text-action" onClick={() => setLoadedMap(selectedVenue.id)}>
                  <MapPin aria-hidden="true" />{ui("Load Google map")}
                </button>
                <p>{ui("Loading this map connects to Google, which receives your IP address and browser information.")}</p>
              </div>
            )}
          </div>
          <div className="map-footer">
            <span>
              <Ticket />{ui(" Starter suggestions · confirm details with the venue.")}</span>
            <a
              href={
                selectedVenue.mapsUrl ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([selectedVenue.name, selectedVenue.address].filter(Boolean).join(" "))}`
              }
              target="_blank"
              rel="noreferrer"
            >{ui("Open in Google Maps ")}<ExternalLink />
            </a>
          </div>
        </>}
      </div>
    </section>
  );
}
