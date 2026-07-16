"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  segundos: number;
  activo: boolean;
  onTiempoAgotado: () => void;
}

export default function Timer({ segundos, activo, onTiempoAgotado }: Props) {
  const [restantes, setRestantes] = useState(segundos);

  useEffect(() => {
    setRestantes(segundos);
  }, [segundos]);

  useEffect(() => {
    if (!activo) return;
    if (restantes <= 0) { onTiempoAgotado(); return; }
    const t = setTimeout(() => setRestantes(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [activo, restantes]);

  const pct     = restantes / segundos;
  const color   = pct > 0.5 ? "#4caf50" : pct > 0.25 ? "#ff9800" : "#f44336";
  const urgente = restantes <= 5 && activo;

  return (
    <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
      <span style={{ color:"#546e7a", fontSize:"11px", letterSpacing:"2px", minWidth:"60px" }}>
        ⏱ TIEMPO
      </span>
      <div style={{ flex:1, height:"6px", background:"rgba(255,255,255,0.05)", borderRadius:"3px", overflow:"hidden" }}>
        <motion.div
          animate={{ width:`${pct*100}%` }}
          transition={{ duration:0.5 }}
          style={{ height:"100%", background:color, borderRadius:"3px",
            boxShadow:`0 0 8px ${color}88` }}
        />
      </div>
      <motion.span
        animate={urgente ? { scale:[1,1.2,1], color:["#f44336","#ff1744","#f44336"] } : {}}
        transition={{ duration:0.5, repeat:urgente?Infinity:0 }}
        style={{ color, fontSize:"18px", fontWeight:"900", minWidth:"36px", textAlign:"right",
          fontFamily:"'Courier New',monospace" }}
      >
        {restantes}s
      </motion.span>
    </div>
  );
}
