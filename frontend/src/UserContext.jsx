import React, { createContext, useState, useEffect, useContext } from 'react';

// Create a context to hold user information
const UserContext = createContext(null);

// Custom hook to access the user context
export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Retrieve user from localStorage if available
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null; // null for logged out state
  
  });

  useEffect(() => {
    // Save user to localStorage whenever it changes
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const updateProfilePicture = (newPicture) => {
    setUser((prevUser) => ({ ...prevUser, profilePicture: newPicture }));
  };

  return (
    <UserContext.Provider value={{ user, setUser, updateProfilePicture }}>
      {children}
    </UserContext.Provider>
  );
};


