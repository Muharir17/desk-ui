import { createContext, useContext } from 'react';

export const DeskUIContext = /* @__PURE__ */ createContext(null);
export const useDeskUI = () => useContext(DeskUIContext);
