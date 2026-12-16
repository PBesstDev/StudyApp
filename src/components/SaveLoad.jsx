import { useState, useEffect } from 'react';
import SubjectDropdown, { loadSubjects } from './SubjectDropdown.jsx'


//Parsing a CSV line into an array of values, looking out for quoted values that may contain commas.
function parseCsvLine(line) {
  let values = [];
  let current = '';
  let inQuotes = false;

  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current = current + char;
    }
  }
  values.push(current.trim());
  return values;
}

// Parsing the file based on its extension. 
// If it's a .jsonl file, it will parse each line as a JSON object.
// If it's a .json file, it will parse the entire file as a JSON object.
// If it's a .csv file, it will parse the first line as headers and the rest as values.
function parseFile(fileName, text) {
  if (fileName.endsWith('.jsonl')) {
    let lines = text.split('\n').filter((line) => line.trim() !== '');
    return lines.map((line) => JSON.parse(line));
  }

  if (fileName.endsWith('.json')) {
    return JSON.parse(text);
  }

  if (fileName.endsWith('.csv')) {
    let lines = text.split('\n').filter((line) => line.trim() !== '');
    let headers = parseCsvLine(lines[0]);
    return lines.slice(1).map((line) => {
      let values = parseCsvLine(line);
      let card = {};
      headers.forEach((header, i) => {
        card[header] = values[i];
      });
      return card;
    });
  }

  throw new Error('Please choose a .json, .jsonl or .csv file');
}

// This function will upload a subject to the server. 
// It will take a file as input, parse it, and send it to the server.
async function uploadSubject(file) {
  let dbName = file.name.replace(/\.(jsonl|json|csv)$/, '');
  let text = await file.text();
  let cards = parseFile(file.name, text);

  let groups = {};
  for (const card of cards) {
    let name = card.subject ? card.subject.toLowerCase().replace(/\W+/g, '_') : dbName;
    (groups[name] ||= []).push(card);
  }

  let messages = [];
  for (const [name, group] of Object.entries(groups)) {
    const response = await fetch('/api/saveload/uploadsubject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dbName: name, cards: group }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    messages.push(data.message);
  }
  return messages.join(', ');
}

function csvValue(value) {
  let text = String(value ?? '').replaceAll('"', "'");
  return `"${text}"`;
}

// This function will create a text representation of the cards in the specified format.
function makeFileText(cards, format) {
  if (format === 'json') {
    return JSON.stringify(cards, null, 2);
  }

  if (format === 'jsonl') {
    return cards.map((card) => JSON.stringify(card)).join('\n');
  }

  let lines = ['keyword,notes,topic,level'];
  for (const card of cards) {
    lines.push(`${csvValue(card.keyword)},${csvValue(card.notes)},${csvValue(card.topic)},${csvValue(card.level)}`);
  }
  return lines.join('\n');
}

function saveToComputer(text, fileName) {
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function downloadSubject(dbName, format) {
  const response = await fetch('/api/databases/getflashcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dbName }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error);
  }
  if (data.length === 0) {
    throw new Error(`${dbName} has no flashcards to download`);
  }

  let cards = data.map((row) => ({ keyword: row.keyword, notes: row.notes, topic: row.topic, level: row.level }));
  saveToComputer(makeFileText(cards, format), `${dbName}.${format}`);
  return `Downloaded ${cards.length} flashcards as ${dbName}.${format}`;
}

export default function SaveLoad() {
  const [uploadMessage, setUploadMessage] = useState('');
  const [downloadName, setDownloadName] = useState('');
  const [downloadFormat, setDownloadFormat] = useState('');
  const [downloadMessage, setDownloadMessage] = useState('');
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    loadSubjects(setSubjects);
  }, []);

  // Handle the file input change event.
  // If no file is uploaded, or somehow the file is invalid, it will set an error message.
  // Else it will attempt to upload the subject, and set the message to the result of the upload.
  async function handleFileChosen(event) {
    const file = event.target.files[0];
    if (!file) {
      setUploadMessage('No file uploaded');
    } else {
      setUploadMessage(`Uploading ${file.name}...`);
      try {
        setUploadMessage(await uploadSubject(file));
        loadSubjects(setSubjects);
      } catch (err) {
        setUploadMessage(err.message);
      }
      event.target.value = '';
    }
    
  }

  // Handle the download form submission event.
  // It will attempt to download the subject from the server, and set the message to the result of the download.
  async function handleDownload(event) {
    event.preventDefault();
    setDownloadMessage('Downloading...');
    try {
      setDownloadMessage(await downloadSubject(downloadName.trim(), downloadFormat));
    } catch (err) {
      setDownloadMessage(err.message);
    }
  }

  return(
    <div>
      <h2>Drop a subject here to upload</h2>
      <input type="file" accept=".json,.jsonl,.csv" onChange={handleFileChosen} />
      <p>{uploadMessage}</p>

      <h2>Download a subject</h2>
      <form onSubmit={handleDownload}>
        <SubjectDropdown 
          SelectedSubject={[downloadName, setDownloadName]}
          subjectArray={subjects} 
          handleSubjectChange={(e) => {setDownloadName(e.target.value)}} 
          additionalOptions={[{ value: '', label: 'Choose a subject', disabled: true, hidden: true, top: true }]}
        />
        <select value={downloadFormat} onChange={(e) => setDownloadFormat(e.target.value)}>
          <option value="" disabled hidden>Choose a file type</option>
          <option value="csv">.csv</option>
          <option value="json">.json</option>
          <option value="jsonl">.jsonl</option>
        </select>
        <button type="submit" disabled={downloadName.trim() === '' || downloadFormat === ''}>
          Download
        </button>
      </form>
      <p>{downloadMessage}</p>
    </div>
  )
}