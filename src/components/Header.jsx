//Header will be the top bar of the app, containing the title and the tab buttons for navigation
import { useState } from 'react';
import TabButton from './TabButton';




async function handleLogoutRequest(headerLoginState, parentValueChange){
  const res = await fetch('/api/users/logout', { method: 'POST' });
  const result = await res.json();
  if (res.ok) {
    console.log('Logout successful');
    headerLoginState[1](false);
    parentValueChange('LogIn');
  } else {
    console.error('Logout failed:', result.error);
  }
}

// Function to handle logout button click.
function handleLogout(headerLoginState, parentValueChange) {
  console.log('Logging out...');
  handleLogoutRequest(headerLoginState, parentValueChange);
}


//Displaying menu only if logged in.
function DisplayHeader(headerLoginState, parentValueChange, currentTab) {
  console.log(currentTab);

  if (headerLoginState[0]) {
    return (
      <>
        <h2>Welcome to the Study App</h2>
        <menu>
          <TabButton 
            isSelected= {currentTab === 'LogOut'} 
            className="tab-button" 
            onClick={() => handleLogout(headerLoginState, parentValueChange)}> 
              Log Out 
            </TabButton>
          <TabButton 
            isSelected= {currentTab === 'Create'} 
            className="tab-button" 
            onClick={() => parentValueChange('Create') }> 
              Create 
          </TabButton>
          <TabButton 
            isSelected= {currentTab === 'Save'} 
            className="tab-button" 
            onClick={() => parentValueChange('Save') }> 
              Save/Load 
          </TabButton>
          <TabButton 
            isSelected= {currentTab === 'Search'} 
            className="tab-button" 
            onClick={() => parentValueChange('Search') }> 
              Search 
          </TabButton>
          <TabButton 
            isSelected= {currentTab === 'Study'} 
            className="tab-button"  
            onClick={() => parentValueChange('Study') }> 
              Study 
          </TabButton>
          {/* <TabButton className="tab-button" label="Log Out" onClick={() => handleLogout(headerLoginState, parentValueChange)} />
          <TabButton className="tab-button" label="Create" onClick={() => {selectedTab[1]('Create'); parentValueChange('Create')} } />
          <TabButton className="tab-button" label="Save/Load" onClick={() => {selectedTab[1]('Save/Load'); parentValueChange('Save/Load')} } />
          <TabButton className="tab-button" label="Search" onClick={() => {selectedTab[1]('Search'); parentValueChange('Search')} } />
          <TabButton className="tab-button" label="Study" onClick={() => {selectedTab[1]('Study'); parentValueChange('Study')} } /> */}
        </menu>
      </>
    )
  } else {
    return (
      <>
        <h2>Welcome to the Study App</h2>
      </>
    )
  }
}





export default function Header({ parentValueChange, parentLoginState, currentTab }) {
  // const [headerLoginState, setHeaderLoginState] = useState([parentLoginState[0]]);
  const headerLoginState = parentLoginState; 

  return(
    <header>
      {DisplayHeader(headerLoginState, parentValueChange, currentTab)}
    </header>
  )
}