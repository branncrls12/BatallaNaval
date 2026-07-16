"use client";
import { createContext, useContext, useState, ReactNode } from "react";

export interface Tema {
  id: string;
  nombre: string;
  primary: string;
  primaryLight: string;
  bg1: string;
  bg2: string;
  bg3: string;
}

export const TEMAS: Tema[] = [
  { id:"azul",   nombre:"🔵 Naval Azul",   primary:"#2196f3", primaryLight:"#1565c0", bg1:"#070d1a", bg2:"#0a1628", bg3:"#0d1f3c" },
  { id:"verde",  nombre:"🟢 Militar Verde", primary:"#4caf50", primaryLight:"#2e7d32", bg1:"#07120a", bg2:"#0a1f12", bg3:"#0d2f1a" },
  { id:"rojo",   nombre:"🔴 Combate Rojo", primary:"#f44336", primaryLight:"#b71c1c", bg1:"#1a0707", bg2:"#280a0a", bg3:"#3a0e0e" },
  { id:"morado", nombre:"🟣 Abismo Morado", primary:"#9c27b0", primaryLight:"#6a1b9a", bg1:"#0f0717", bg2:"#1a0d28", bg3:"#26123a" },
  { id:"naranja",nombre:"🟠 Atardecer", primary:"#ff9800", primaryLight:"#e65100", bg1:"#1a0f07", bg2:"#28160a", bg3:"#3a200e" },
];

export type Dificultad = "facil" | "normal" | "dificil";

interface ThemeContextType {
  tema: Tema;
  setTemaId: (id:string) => void;
  dificultad: Dificultad;
  setDificultad: (d:Dificultad) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [temaId, setTemaId] = useState("azul");
  const [dificultad, setDificultad] = useState<Dificultad>("normal");
  const tema = TEMAS.find(t=>t.id===temaId) || TEMAS[0];
  return (
    <ThemeContext.Provider value={{ tema, setTemaId, dificultad, setDificultad }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if(!ctx) throw new Error("useTheme debe usarse dentro de ThemeProvider");
  return ctx;
}
