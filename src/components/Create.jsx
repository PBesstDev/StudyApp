import {useState, useEffect } from 'react'

import CreateFields from './CreateFields'
import SubjectDropdown, { loadSubjects } from './SubjectDropdown.jsx'

//To-DO: Add a catch statement for situations when no subject is selected but a card is submitted to the server.





export default function Create(){



  //State to ensure that page gets updated once a subject is picked
  const SelectedSubject = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    loadSubjects(setSubjects);
  }, []);

  function handleSubjectChange(event) {
    SelectedSubject[1](event.target.value);
    
  }
  let subject = SelectedSubject[0] === '__new__' ? newSubject.trim() : SelectedSubject[0];


  return (
  <div id="content">
    <div id="flashcard-subject">
      <SubjectDropdown 
        SelectedSubject={SelectedSubject} 
        subjectArray={subjects} 
        handleSubjectChange={handleSubjectChange}
        additionalOptions={[
          { value: '', label: 'Choose a subject', disabled: true, hidden: true, top: true },
          { value: '__new__', label: '+ New Subject' },
        ]} />
      {SelectedSubject[0] === '__new__' && (
        <input
          type="text"
          placeholder="New subject name"
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
        />
      )}
    </div>
    <CreateFields thisSelectedSubject={subject} />
  </div>
)
}