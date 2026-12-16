import { useState, useEffect } from 'react';

import StudyCard from './StudyCard';

// Load the cards for the study session from the server.
async function loadSessionCards(session) {
  let subjects = [...new Set(session.map((item) => item.subject))];
  let allCards = [];

  // For each subject in the study session, fetch the flashcards from the server and filter them based on the IDs in the session.
  for (const subject of subjects) {
    const response = await fetch('/api/databases/getflashcards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dbName: subject }),
    });
    const rows = await response.json();
    let wantedIds = session.filter((item) => item.subject === subject).map((item) => item.id);
    let wanted = rows.filter((row) => wantedIds.includes(row.id));
    allCards.push(...wanted.map((row) => ({ ...row, subject: subject })));
  }

  return allCards;
}

// The parent component for the study cards (StudyCard.jsx). 
// It manages the state of the study session and renders the StudyCard component for the active card in the pile.
export default function StudyCardBody({ studySession }) {
  const [pile, setPile] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPile() {
      try {
        const cards = await loadSessionCards(studySession[0]);
        setPile(cards);
      } catch (err) {
        console.error('Error loading study cards:', err);
      }
      setIsLoading(false);
    }

    loadPile();
  }, []);

  // When the user keeps a card, move it to the end of the pile.
  function keepCard() {
    setPile([...pile.slice(1), pile[0]]);
  }

  // When the user discards a card, remove it from the pile.
  function discardCard() {
    setPile(pile.slice(1));
  }

  //Housekeeping messages below.
  if (studySession[0].length === 0) {
    return <p>Your study session is empty. Add some cards from Search first.</p>;
  }

  if (isLoading) {
    return <p>Loading cards...</p>;
  }

  if (pile.length === 0) {
    return <p>All done! The study pile is empty.</p>;
  }

  let current = pile[0];

  // Render the StudyCard component for the active card in the pile.
  return (
    <StudyCard
      key={`${current.subject}-${current.id}`}
      title={current.topic ? `${current.subject}: ${current.topic}` : current.subject}
      question={current.keyword}
      answer={current.notes}
      onKeep={keepCard}
      onDiscard={discardCard}
    />
  );
}