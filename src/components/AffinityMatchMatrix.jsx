import { ui } from "../i18n/core";
import { useState, useEffect, useMemo } from "react";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import VibeDoodle from "./VibeDoodle";
import { findVenues } from "../lib/goodPlansApi";
import { FRIENDS_DATA } from "../data/mockData";
import { rankIdeas } from "../../shared/recommendations";
import "./AffinityMatchMatrix.css";

const activityNames = {
  "coffee-stroll": "Coffee & a stroll",
  "board-games": "A little friendly competition",
  "pottery-workshop": "Make something together",
  "outdoor-walk": "A breath of sea air",
  "dinner-out": "Dinner & a proper catch-up",
  retreat: "A day to slow down",
};

export default function AffinityMatchMatrix({
  selectedFriends,
  setSelectedFriends,
  onOpenPlanModal,
  friends = FRIENDS_DATA,
  example = true,
  onPersonalise,
  city = "Dublin",
  preferences = {},
}) {
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [retry, setRetry] = useState(0);
  const activeFriends = friends.filter((f) =>
    selectedFriends.includes(f.id),
  );

  const recommendations = useMemo(() => rankIdeas(catalog, activeFriends, preferences), [catalog, friends, selectedFriends, preferences]);
  const selectionKey = selectedFriends.join("|");
  useEffect(() => { setExpanded(false); }, [selectionKey, city]);

  useEffect(() => {
    let current = true;
    setError("");
    setCatalog([]);
    setLoading(true);
    findVenues({ city, country: preferences.profile?.country })
      .then((result) => {
        if (current) setCatalog(result.venues || []);
      })
      .catch(() => {
        if (current)
          setError("We couldn’t load ideas just now. Please try again.");
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [city, preferences.profile?.country, retry]);

  const FriendRow = example ? "div" : "button";
  const IdeaRow = example ? "article" : "button";
  return (
    <section className={`circle-edit${example ? " circle-example" : ""}`} aria-labelledby="circle-title">
      <header className="circle-heading">
        <div>
          <p className="circle-eyebrow">{ui("Women’s social cohorts")}</p>
          <h2 id="circle-title">{ui("Good company.")}<br />
            <em>{ui("A few good ideas.")}</em>
          </h2>
        </div>
        <p>
          {ui(example ? "Example preview · Maya and Aoife are fictional friends. See how their interests could become a plan, then add your own people in your dashboard." : "Choose your saved friends and explore ideas for time together. Suggestions are starting points; confirm details with the venue.")}
        </p>
      </header>
      {example && onPersonalise && <button className="circle-more" onClick={onPersonalise}>{ui("Add my own people ")}<ArrowUpRight size={18} /></button>}
      <div className="circle-workspace">
        <div className="circle-people">
          <div className="circle-step">
            <span>01</span>
            <h3>{ui("Who’s coming?")}</h3>
            <small>{activeFriends.length}{" "}{ui(activeFriends.length === 1 ? "friend selected" : "friends selected")}</small>
          </div>
          <p className="circle-hint">{ui(example ? "Two example friends, a few shared interests." : "Tap a friend to add or remove them.")}</p>
          <div
            className="circle-friends"
            role="group"
            aria-label={ui("Choose friends")}
          >
            {(example ? activeFriends : friends).map((friend) => {
              const selected = selectedFriends.includes(friend.id);
              return (
                <FriendRow
                  type={example ? undefined : "button"}
                  className={`circle-friend ${selected ? "is-selected" : ""}`}
                  key={friend.id}
                  aria-pressed={example ? undefined : selected}
                  onClick={example ? undefined : () =>
                    setSelectedFriends(
                      selected
                        ? selectedFriends.filter((id) => id !== friend.id)
                        : [...selectedFriends, friend.id],
                    )
                  }
                >
                  {friend.avatar ? <img src={friend.avatar} alt="" loading="lazy" /> : <span className="circle-initial" aria-hidden="true">{friend.name.slice(0, 1)}</span>}
                  <span>
                    <b>{friend.name}</b>
                    <small>{(example ? (friend.interests || []).slice(0, 2).map(ui) : (friend.interests || []).slice(0, 2)).join(" · ")}</small>
                  </span>
                  {!example && <span className="circle-check" aria-hidden="true">{selected && <Check size={14} />}</span>}
                </FriendRow>
              );
            })}
          </div>

        </div>
        <div className="circle-ideas" aria-busy={loading}>
          <div className="circle-step">
            <span>02</span>
            <h3>{ui("Pick your kind of plan.")}</h3>
          </div>
          <p className="circle-hint">
            {ui(activeFriends.length
              ? `Ideas for ${activeFriends.map((f) => f.name.split(" ")[0]).join(", ")}.`
              : "Start by choosing someone on the left.")}
          </p>
          {!activeFriends.length ? <p className="circle-state">{ui("Select a friend to see ideas.")}</p> : loading ? (
            <p className="circle-state" role="status">{ui("Finding a few good ideas…")}</p>
          ) : error ? (
            <div className="circle-state" role="alert">
              <p>{ui(error)}</p>
              <button
                className="circle-more"
                onClick={() => setRetry((n) => n + 1)}
              >{ui("Try again")}</button>
            </div>
          ) : !recommendations.length ? (
            <p className="circle-state">
              {ui(activeFriends.length
                ? "No starter venues for this city yet. You can still create your own plan."
                : "Good plans start with your people. Select a friend to see ideas.")}
            </p>
          ) : (
            <>
              <div className="circle-recommendations">
                {recommendations
                  .slice(0, expanded ? undefined : 3)
                  .map((idea, index) => (
                    <IdeaRow
                      className="circle-idea"
                      key={`${idea.iconName}-${index}`}
                      onClick={example ? undefined : () => onOpenPlanModal(idea)}
                    >
                      <span className="circle-doodle" aria-hidden="true">
                        <VibeDoodle type={idea.iconName} size={34} />
                      </span>
                      <span className="circle-idea-copy">
                        {index === 0 && (
                          <small className="circle-pick-label">{ui("A place to start")}</small>
                        )}
                        <b>{ui(preferences.profile?.country === "BR" ? idea.name : activityNames[idea.iconName] || idea.name)}</b>
                        <span>{idea.venue?.name || ui(idea.vibe)}</span>
                        {idea.reason && <small className="circle-reason">{ui(idea.reason)}</small>}
                      </span>
                      <span className="circle-idea-action">{ui(example ? "Example idea" : "Make a plan ")}{!example && <ArrowUpRight size={18} />}
                      </span>
                    </IdeaRow>
                  ))}
              </div>
              {!example && recommendations.length > 3 && (
                <button
                  className="circle-more"
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                >
                  {ui(expanded
                    ? "Show fewer ideas"
                    : `See ${recommendations.length - 3} more ideas`)}
                  <ChevronDown
                    size={16}
                    style={{
                      transform: expanded ? "rotate(180deg)" : undefined,
                    }}
                  />
                </button>
              )}
            </>
          )}
          <p className="circle-footnote">
            {ui(example ? "Illustrative suggestions, not a compatibility test." : "Ideas are ordered using your saved interests and preferences on this device. Names and notes are not sent to the recommendation service.")}
          </p>
        </div>
      </div>
    </section>
  );
}
