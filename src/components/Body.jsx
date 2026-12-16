import { useState, useEffect } from 'react';

import Create from './Create';
import Login from './Login';
import Search from './Search';
import SaveLoad from './SaveLoad';
import StudyCardBody from './StudyCardBody';



//Body imports the appropriate component based on the view prop passed to it.
export default function Body({ view, parentLoginState }) {
  // console.log(`Body component received login state: ${parentLoginState[0]}, view: ${view[0]}`);
  
  //temporary login state to be passed to the Login component. This will be replaced with a more robust login system in the future.
  const isLoggedIn = parentLoginState[0];
  const currentView = view[0];

  const studySession = useState([]);


  // This function will render the appropriate component based on the current view and login state.
  function renderContent(view, parentLoginState) {

    // If the user is not logged in, or if the current view is the login view, render the Login component.
    if (currentView === 'LogIn' || !isLoggedIn ) {
      return (<Login LoginState={parentLoginState} view={view} />);
    } else if (currentView === 'Create') {
      return (<Create />);
    } else if (currentView === 'Save') {
      return (<SaveLoad />);
    } else if (currentView === 'Search') {  
      return (<Search studySession={studySession}/>);
    } else if( currentView === 'Study') {
      return( <StudyCardBody studySession={studySession}/>);
    } else {
      return (<h1>Invalid view</h1>);}
  } 


  return (
    <div>
      {renderContent(view, parentLoginState)}
    </div>
  )
}