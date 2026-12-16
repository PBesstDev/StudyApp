import { useState } from 'react';


async function confirmCardCreate(props){
  if (!props.subject || !props.key_phrase || !props.notes) {
    return [false, 'Missing required fields'];
  }
  const res = await fetch('/api/databases/newflashcard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dbName: props.subject, keyword: props.key_phrase, notes: props.notes }),
  });
  const result = await res.json();
  return res.ok ? [true, ''] : [false, result.error];
}


export default function CreateFields({thisSelectedSubject}){
  let [keyPhrase, setKeyPhrase] = useState('');
  let [notes, setNotes] = useState('');
  let thisSubject = thisSelectedSubject


  // Function to handle the creation of a new flashcard.
  // It will submit the new flashcard data to the server and update the local state accordingly.
  async function handleCardCreate(event) {
    event.preventDefault();

    try {
      const [success, error ] = await confirmCardCreate({
        subject: thisSubject,
        key_phrase: keyPhrase,
        notes: notes
      });
      if (success) {
        console.log('Flashcard created successfully');
        setKeyPhrase('');
        setNotes('');
      } else {
        console.log(`Flashcard creation failed: ${error}`);
      }
    } catch (err) {
      console.error('Error during flashcard creation:', err);
    }
    
  }

  return (
    <form onSubmit={handleCardCreate}>
        <input 
          type="text" 
          placeholder="Key Word, Concept, or Phrase" 
          value={keyPhrase} 
          onChange={(e) => setKeyPhrase(e.target.value)} 
        />
        <input 
          type="text" 
          placeholder="Relative Notes" 
          value={notes} 
          onChange={(e) => setNotes(e.target.value)}   
        />
         <button type="submit">Create Card</button>
      </form>
  )
}