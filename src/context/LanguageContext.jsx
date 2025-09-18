'use client';
import { createContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import ps from '../locales/ps.json';
import pa from '../locales/pa.json';

const translationsMap = { en, ps, pa };

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');

  // Nested key support
  const t = (key) => {
    return key.split('.').reduce((obj, k) => (obj ? obj[k] : null), translationsMap[language]) || key;
  };

  // Set page direction dynamically
  useEffect(() => {
    document.documentElement.dir = language === 'en' ? 'ltr' : 'rtl';
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
