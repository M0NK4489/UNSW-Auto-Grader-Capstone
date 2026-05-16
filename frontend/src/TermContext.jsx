// src/context/TermContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from './UserContext';

const TermContext = createContext();

export const TermProvider = ({ children }) => {
  const { user } = useUser();
  const [selectedTerm, setSelectedTerm] = useState('');
  const [terms, setTerms] = useState([]);
  const [currentTerm, setCurrentTerm] = useState(null);

  // Sort terms function
  const sortTerms = (terms) => {
    const sortedTerms = [...terms].sort((a, b) => {
      const [yearA, termA] = a.termName.split('T');
      const [yearB, termB] = b.termName.split('T');
      const yearDiff = parseInt(yearB) - parseInt(yearA);
      if (yearDiff !== 0) return yearDiff;
      return parseInt(termB) - parseInt(termA);
    });
    return sortedTerms;
  };

  // Fetch terms and set the current term
  useEffect(() => {
    const fetchData = async () => {
      if (!user || !user.zid) {
        setTerms([]);
        setCurrentTerm(null);
        setSelectedTerm('');
        return;
      }
  
      try {
        const [currentTermResponse, coursesResponse] = await Promise.all([
          axios.get('http://localhost:8000/student/currentterm'),
          axios.get(`http://localhost:8000/student/courses_by_student?studentZID=${user.zid}`),
        ]);

        const currentTermData = currentTermResponse.data;
        setCurrentTerm(currentTermData);

        const termsMap = new Map();
        coursesResponse.data.forEach((course) => {
          const { termId, termName } = course;
          if (!termsMap.has(termId)) {
            termsMap.set(termId, { termId, termName });
          }
        });
        const uniqueTerms = Array.from(termsMap.values());
        const sortedTerms = sortTerms(uniqueTerms);
        setTerms(sortedTerms);

        // Set the selected term
        if (termsMap.has(currentTermData.termId)) {
          setSelectedTerm(currentTermData.termId);
        } else if (sortedTerms.length > 0) {
          setSelectedTerm(sortedTerms[0].termId);
        }
      } catch (err) {
        console.error('Failed to fetch terms:', err);
      }
    };

    fetchData();
  }, [user]);

  return (
    <TermContext.Provider value={{ terms, currentTerm, selectedTerm, setSelectedTerm,  }}>
      {children}
    </TermContext.Provider>
  );
};

export const useTerm = () => useContext(TermContext);
