import { useState, useEffect } from "react";
import SubjectDropdown, { loadSubjects } from './SubjectDropdown.jsx'
import SearchAIButton from './SearchAI.jsx'

// Function to search flashcards in the database based on the selected subject and search text.
async function searchFlashcards(url, dbName, searchText) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dbName, searchText }),
  });
  const data = await response.json();
  // console.log(response.status, data);

  // Handle different response statuses and return appropriate data or error messages.
  if (response.status === 404) {
    return { cards: [], message: data.message || data.error };
  }
  if (!response.ok) {
    throw new Error(data.error);
  }
  return { cards: data.cards, message: '' };
}

// Function to generate a unique key for each card based on its subject and ID.
function cardKey(card) {
  return `${card.subject}-${card.id}`;
}

// Component to display the list of found cards with checkboxes for selection.
function FoundCardsList({ cards, checkedKeys, toggleCard }) {
  if (cards.length === 0) {
    return null;
  }
  return (
    <ul>
      {cards.map((card) => (
        <li key={`${card.subject}-${card.id}`}>
          <label>
            <input
              type="checkbox"
              checked={checkedKeys.includes(cardKey(card))}
              onChange={() => toggleCard(card)}
            />
            <strong>Subject:</strong> {card.subject} <br />
            <strong>Topic:</strong> {card.topic} ({card.level}) <br />
            <strong>Keyword:</strong> {card.keyword} <br />
            <strong>Notes:</strong> {card.notes} <br />
            {card.match != null && (
              <span className="match-badge" title="How closely this card matches your search">
                {Math.round(card.match * 100)}% match
              </span>
            )}
          </label>
        </li>
      ))}
    </ul>
  );
}

export default function Search({ studySession }) {
  const [subjects, setSubjects] = useState([]);
  const SelectedSubject = useState('');
  const [findMe, setFindMe] = useState("");
  const [foundCards, setFoundCards] = useState([]);
  const [searchMessage, setSearchMessage] = useState('');
  const [checkedKeys, setCheckedKeys] = useState([]);

  useEffect(() => {
    loadSubjects(setSubjects);
  }, []);

  function handleSubjectChange(event) {
    SelectedSubject[1](event.target.value);
  }

  async function runSearch(url) {
    let subject = SelectedSubject[0];
    try {
      const { cards, message } = await searchFlashcards(url, subject, findMe);
      setFoundCards(cards.map((card) => ({ ...card, subject: card.subject || subject })));
      setSearchMessage(message);
    } catch (err) {
      setFoundCards([]);
      setSearchMessage(err.message);
    }
    setCheckedKeys([]);
  }

  function handleSearch(event) {
    event.preventDefault();
    runSearch('/api/databases/searchflashcards');
  }

  function handleSemanticSearch() {
    runSearch('/api/databases/semanticsearch');
  }

  function toggleCard(card) {
    let key = cardKey(card);
    if (checkedKeys.includes(key)) {
      setCheckedKeys(checkedKeys.filter((k) => k !== key));
    } else {
      setCheckedKeys([...checkedKeys, key]);
    }
  }

  function selectAll() {
    setCheckedKeys(foundCards.map((card) => cardKey(card)));
  }

  function addToStudySession() {
    let session = studySession[0];
    let setSession = studySession[1];

    let picked = foundCards
      .filter((card) => checkedKeys.includes(cardKey(card)))
      .map((card) => ({ subject: card.subject, id: card.id }));

    let newOnes = picked.filter((p) =>
      !session.some((s) => s.subject === p.subject && s.id === p.id)
    );

    setSession([...session, ...newOnes]);
    setSearchMessage(`Added ${newOnes.length} cards. Study session now has ${session.length + newOnes.length}.`);
    setCheckedKeys([]);
  }


  return (
    // The Search component allows the user to select a subject, enter a search term, and search for flashcards in the database. 
    // It then displays the results and allows the user to select cards to add to their study session.
    <>
      <form className="search-form" onSubmit={handleSearch}>
        <SearchAIButton handleClick={handleSemanticSearch} />
        <SubjectDropdown
          SelectedSubject={SelectedSubject}
          subjectArray={subjects}
          handleSubjectChange={handleSubjectChange}
          additionalOptions={[{ value: '', label: 'All subjects', top: true }]}
        />
        <input
          type="text"
          placeholder="Search for..."
          value={findMe}
          onChange={(e) => setFindMe(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <p>{searchMessage}</p>

      {/* If there are found cards, display the "Select all" and "Add to study session" buttons. 
          If any cards have been selected, display the "Deselect all" button instead of "Select all".
      */}
      {foundCards.length > 0 && (
        <div>
          {checkedKeys.length > 0
            ? <button type="button" onClick={() => setCheckedKeys([])}>Deselect all</button>
            : <button type="button" onClick={selectAll}>Select all</button>
          }
          <button type="button" onClick={addToStudySession} disabled={checkedKeys.length === 0}>
            Add {checkedKeys.length} to study session
          </button>
        </div>
      )}

      <FoundCardsList 
        cards={foundCards} 
        checkedKeys={checkedKeys} 
        toggleCard={toggleCard} 
      />
    </>
  );
}