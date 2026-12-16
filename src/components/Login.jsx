import { useState } from 'react';
import TabButton from './TabButton.jsx';


// This function will send a POST request to the backend with the username and password provided by the user.
// Currently the password comparison is plaintext, which is a security risk. 
// In a production environment, we should hash passwords and compare those.
async function confirmLogin(props){
  // console.log("ConfirmLogin props: ", props.user_name, props.pass_word);
  let user_name = props.user_name;
  let pass_word = props.pass_word;
  // console.log("ConfirmLogin props: ", user_name, pass_word);
  let success = false;
  let failureReason = '';

  const res = await fetch('/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_name, pass_word }),
  });
  const result = await res.json();
  if (res.ok) {
    success = true;
    failureReason = '';
  } else {
    success = false;
    failureReason = result.error || 'Unknown error';
  }
  return [success, failureReason];
}

// This function will send a POST request to the backend with the username and password provided by the user.
// If the username is already in use, it will return an error message to the client. 
// Otherwise, it will add the new user to the database.
async function confirmRegister(props){
  // console.log("ConfirmRegister props: ", props.username, props.password);
  let username = props.username;
  let password = props.password;
  let success = false;
  let failureReason = '';

  try {
    const res = await fetch('/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const result = await res.json();
    if (res.ok) {
      success = true;
      failureReason = '';
    } else {
      success = false;
      failureReason = result.error || 'Unknown error';
    }
  } catch (err) {
      console.error('Error during registration:', err);
    }
  return [success, failureReason];
}




export default function Login( { LoginState, view }) {

  //setting username and password state to be used in the login function.
  let [username, setUsername] = useState('');
  let [password, setPassword] = useState('');


  // Function to handle login button click. 
  // Calls an async function that communicates with the server.
  async function handleLogin(event) {
    event.preventDefault();
    try {
      const [success, failureReason] = await confirmLogin({
          user_name: username,
          pass_word: password
        });

        if (success) {
          console.log('Login successful');
          view[1]('Create');
        } else {
          console.log(`Login failed: ${failureReason}`);
        }
        LoginState[1](success);
    } catch (err) {
      console.error('Error during login:', err);
      LoginState[1](false);
    }
  }


  // Function to handle register button click. 
  // Calls an async function that communicates with the server.
  async function handleRegister() {
    try{
      const [success, failureReason] = await confirmRegister({
      username: username,
      password: password
      });

      if (success) {
        console.log('Register successful');
        view[1]('Create');
      } else {
        console.log(`Register failed: ${failureReason}`);
      }
      LoginState[1](success);
    } catch (err) {
      console.error('Error during registration:', err);
      LoginState[1](false);
    }
  }


  /*
    ***********************************UPDATED***********************************
    Changed the password input type to "password" to hide the characters being typed.
    *****************************************************************************
    */
  return (

      <form onSubmit={handleLogin}>
        <input 
          type="text" 
          placeholder="Username" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)}   
        />
         <button type="submit">Log in</button>
        <TabButton className="study-button" label="Register" type="button" onClick={() => handleRegister()} />
      </form>
  )
}