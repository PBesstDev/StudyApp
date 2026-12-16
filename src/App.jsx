import { useState } from 'react';

import Header from './components/Header';
import Body from './components/Body';

import './App.css';


function App() {
  // usually React states are held in de-structured array pairs
  // but for combining them into a single object allows for passing them as a single prop to child components.
  const selectedTab = useState('LogIn');
  const loginState = useState(false);

  // Function to handle tab selection from the Header component.
  // It will receive the selected tab from the Header component, pass it back to App (parent).
  // This will in turn be passed to the Body component to determine what to render.
  const handleTabSelect = (headerSelector) => {
    selectedTab[1](headerSelector);
  };

  // Render the Header and Body components;
  // passing the handleTabSelect function to the Header component to use the Header's state as a means to modify body composition.
  return (
    <>
      <Header parentValueChange={ handleTabSelect } parentLoginState={ loginState } currentTab={ selectedTab[0] }/>
      <Body view={selectedTab} parentLoginState={ loginState } />
    </>
  )
}

export default App
