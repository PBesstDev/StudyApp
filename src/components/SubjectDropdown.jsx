import { useState, useEffect } from 'react';

  // This function will create a dropdown menu of subjects for the user to select from.
  // subjectArray is a (currently mocked up) list of all available subjects as downloaded from the server (or in this case, local)
  // additionalOptions is an array of additional options to be added to the dropdown menu.

export async function loadSubjects(setSubjects) {
  try {
    const response = await fetch('/api/databases/getsubjects');
    if (!response.ok) throw new Error('Failed to load subjects');
    setSubjects(await response.json());
  } catch (err) {
    console.error('Error loading subjects:', err);
  }
}

  export default function SubjectDropdown({ SelectedSubject, subjectArray, handleSubjectChange, additionalOptions }) {
  let tempSubjects = subjectArray.map((subject) => (
    <option key={subject} value={subject}>{subject}</option>
  ));

  if (additionalOptions) {
    additionalOptions.forEach((option) => {
      let subjectElement = (
        <option key={option.value} value={option.value} disabled={option.disabled} hidden={option.hidden}>
          {option.label}
        </option>
      );
      option.top ? tempSubjects.unshift(subjectElement) : tempSubjects.push(subjectElement)
    });
  }

    //Adding a default option to the beginning of the array to prompt the user to select a subject. 
    // This option is disabled and hidden once a subject is selected; only a placeholder for the dropdown menu.
    return(
        <select value = {SelectedSubject[0]} onChange={handleSubjectChange}>
          {tempSubjects}
        </select>
    )
  }