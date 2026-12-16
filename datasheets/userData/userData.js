//mock-up of user data for login and register functions. 
// This is a temporary solution to be stored in localStorage until a true database is implemented.

//mock array of starting users is in ./startingUsers.js.
// new additions will be added to localStorage; 
// use localStorage.removeItem('users') in terminal to reset the user list to this starting array.

import startingUsers from './startingUsers.js';

const STORAGE_KEY = 'users';

// The users array will be initialized with the startingUsers array or the saved users from localStorage.
export const users = loadUsers();


// Attempts to load users from localStorage. 
// If no users are found, it will return the startingUsers array.
function loadUsers() {
  const savedText = localStorage.getItem(STORAGE_KEY);
  if (savedText === null) {
    return startingUsers;
  }
  return JSON.parse(savedText);
}


// Saves the current (updated) users array to localStorage.
export function saveUsers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}




