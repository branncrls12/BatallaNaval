"use client";
import { motion } from "framer-motion";

interface Props {
  stats: {
    disparos: number;
    impactos: number;
    fallados: number;
    barcosHundidosEnemigo: number;
    barcosHundidosPropio: number;
    tiempo: string;
  };
  onMenuPrincipal: () => void;
  onJugarDeNuevo: () => void;
}

export default function PantallaDerrotaTiempo({ stats, onMenuPrincipal, onJugarDeNuevo }: Props) {
  const precision = stats.disparos > 0 ? Math.round((stats.impactos / stats.disparos) * 100) : 0;

  return (
    <div style={{
      position:"fixed", top:0, left:0, right:0, bottom:0,
      background:"rgba(0,0,0,0.9)",
      display:"flex", alignItems:"center", justifyContent:"center",
      zIndex:9999, backdropFilter:"blur(8px)",
    }}>
      <motion.div
        initial={{ scale:0.3, opacity:0, y:80 }}
        animate={{ scale:1, opacity:1, y:0 }}
        transition={{ type:"spring", damping:12, delay:0.1 }}
        style={{
          background:"linear-gradient(135deg,#0a0e1a,#1a0e0e,#240a0a)",
          border:"2px solid #ff9800",
          borderRadius:"24px", padding:"48px 40px",
          textAlign:"center", maxWidth:"460px", width:"90%",
          boxShadow:"0 0 80px rgba(255,152,0,0.45)",
          position:"relative", overflow:"hidden",
          fontFamily:"'Courier New',monospace",
        }}
      >
        {/* Reloj animado */}
        <motion.div
          animate={{ rotate:[0,360] }}
          transition={{ duration:4, repeat:Infinity, ease:"linear" }}
          style={{ fontSize:"96px", lineHeight:1, marginBottom:"12px", display:"inline-block",
            filter:"drop-shadow(0 0 25px rgba(255,152,0,0.7))" }}
        >
          ⏰
        </motion.div>

        <motion.h1
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
          style={{ fontSize:"36px", fontWeight:"900", letterSpacing:"4px", color:"#ff9800",
            textShadow:"0 0 30px rgba(255,152,0,0.9)", marginBottom:"8px" }}
        >
          ¡TIEMPO AGOTADO!
        </motion.h1>

        <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.6}}
          style={{ color:"#ffab91", fontSize:"14px", marginBottom:"24px", letterSpacing:"1px" }}>
          ⏳ Se acabó el tiempo máximo de la partida — ¡PERDISTE!
        </motion.p>

        {/* STATS */}
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.7}}
          style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"14px", padding:"20px", marginBottom:"24px" }}>
          {[
            { icon:"⏱", label:"Tiempo transcurrido",   value: stats.tiempo, color:"white" },
            { icon:"🎯", label:"Disparos realizados",   value: String(stats.disparos), color:"white" },
            { icon:"💥", label:"Impactos",              value:`${stats.impactos} (${precision}%)`, color:"#4caf50" },
            { icon:"💧", label:"Disparos fallados",     value: String(stats.fallados), color:"#2196f3" },
            { icon:"💀", label:"Barcos enemigos hundidos", value:`${stats.barcosHundidosEnemigo} / 5`, color:"#4caf50" },
            { icon:"🚢", label:"Tus barcos hundidos",    value:`${stats.barcosHundidosPropio} / 5`, color:"#f44336" },
          ].map((s,i)=>(
            <motion.div key={i}
              initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.8+i*0.08 }}
              style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0",
                borderBottom:i<5?"1px solid rgba(255,255,255,0.05)":"none" }}
            >
              <span style={{ color:"#90caf9", fontSize:"12px" }}>{s.icon} {s.label}</span>
              <span style={{ color:s.color, fontWeight:"700", fontSize:"13px" }}>{s.value}</span>
            </motion.div>
          ))}
        </motion.div>

        <div style={{ background:"rgba(255,152,0,0.08)", border:"1px solid rgba(255,152,0,0.25)", borderRadius:"10px", padding:"10px 14px", marginBottom:"24px" }}>
          <div style={{ color:"#ffcc80", fontSize:"11px", lineHeight:"1.6" }}>
            💡 Consejo: Ataca más rápido y con mejor estrategia. ¡Recuerda que cada turno cuenta!
          </div>
        </div>

        {/* BOTONES */}
        <div style={{ display:"flex", gap:"12px" }}>
          <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onMenuPrincipal}
            style={{ flex:1, padding:"14px", background:"linear-gradient(135deg,#1565c0,#2196f3)", border:"1px solid rgba(33,150,243,0.5)", borderRadius:"10px", color:"white", fontSize:"12px", fontWeight:"800", cursor:"pointer", letterSpacing:"1px" }}>
            🏠 MENÚ
          </motion.button>
          <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onJugarDeNuevo}
            style={{ flex:1, padding:"14px", background:"linear-gradient(135deg,#e65100,#ff9800)", border:"1px solid rgba(255,152,0,0.5)", borderRadius:"10px", color:"white", fontSize:"12px", fontWeight:"800", cursor:"pointer", letterSpacing:"1px" }}>
            🔄 JUGAR DE NUEVO
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
