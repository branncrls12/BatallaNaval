"use client";
import { motion } from "framer-motion";

interface Props {
  tipo: "impacto" | "agua" | "hundido";
  coordenada: string;
  esIA: boolean;
  onContinuar: () => void;
}

export default function ModalResultado({ tipo, coordenada, esIA, onContinuar }: Props) {
  const config = {
    impacto: { icon:"💥", titulo:"¡IMPACTO!", color:"#f44336", bg:"rgba(244,67,54,0.15)", mensaje: esIA ? "La IA te ha impactado" : "¡Diste en el blanco!" },
    agua:    { icon:"💧", titulo:"¡AGUA!",    color:"#2196f3", bg:"rgba(33,150,243,0.15)", mensaje: esIA ? "La IA falló el disparo" : "El disparo cayó al agua" },
    hundido: { icon:"💀", titulo:"¡HUNDIDO!", color:"#ff6b35", bg:"rgba(255,107,53,0.15)", mensaje: esIA ? "¡La IA hundió tu barco!" : "¡Hundiste un barco enemigo!" },
  };
  const c = config[tipo];

  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      onClick={onContinuar}
      style={{
        position:"fixed", inset:0, background:"rgba(0,0,0,0.55)",
        display:"flex", alignItems:"center", justifyContent:"center",
        zIndex:4000, backdropFilter:"blur(3px)", cursor:"pointer",
      }}
    >
      <motion.div
        initial={{ scale:0.5, opacity:0, y:30 }}
        animate={{ scale:1, opacity:1, y:0 }}
        exit={{ scale:0.5, opacity:0 }}
        transition={{ type:"spring", damping:15 }}
        onClick={e => e.stopPropagation()}
        style={{
          background:`linear-gradient(135deg,#0a0e1a,#112240)`,
          border:`2px solid ${c.color}`,
          borderRadius:"16px", padding:"32px 28px",
          textAlign:"center", minWidth:"260px",
          boxShadow:`0 0 50px ${c.color}55`,
          fontFamily:"'Courier New',monospace",
        }}
      >
        <motion.div
          animate={{ scale:[1,1.3,1], rotate:[0,10,-10,0] }}
          transition={{ duration:0.6, repeat:2 }}
          style={{ fontSize:"64px", lineHeight:1, marginBottom:"12px" }}
        >
          {c.icon}
        </motion.div>

        <div style={{ fontSize:"28px", fontWeight:"900", color:c.color, letterSpacing:"4px", marginBottom:"6px",
          textShadow:`0 0 20px ${c.color}` }}>
          {c.titulo}
        </div>

        <div style={{ color:"#90caf9", fontSize:"13px", marginBottom:"12px" }}>{c.mensaje}</div>

        <div style={{ background:c.bg, border:`1px solid ${c.color}44`, borderRadius:"8px",
          padding:"8px 16px", marginBottom:"20px", display:"inline-block" }}>
          <span style={{ color:c.color, fontSize:"16px", fontWeight:"900", letterSpacing:"3px" }}>
            {coordenada}
          </span>
        </div>

        <div>
          <motion.button
            whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }}
            onClick={onContinuar}
            style={{
              padding:"10px 32px", borderRadius:"8px", cursor:"pointer",
              background:`linear-gradient(135deg,${c.color}aa,${c.color})`,
              border:`1px solid ${c.color}`, color:"white",
              fontSize:"13px", fontWeight:"800", letterSpacing:"2px",
            }}
          >
            CONTINUAR
          </motion.button>
        </div>

        <div style={{ color:"#37474f", fontSize:"10px", marginTop:"10px" }}>
          (o haz click fuera para continuar)
        </div>
      </motion.div>
    </motion.div>
  );
}
