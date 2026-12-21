'use client';
import { createContext, useContext } from 'react';

const empty = Object.freeze({});
const ContentContext = createContext(empty);
export function SiteContent({ overrides, children }) {
  return <ContentContext.Provider value={overrides}>{children}</ContentContext.Provider>;
}
export function useSectionOverrides(section) {
  return useContext(ContentContext)[section] || empty;
}
