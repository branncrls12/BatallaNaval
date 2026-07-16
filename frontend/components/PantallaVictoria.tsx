"use client";
import { motion } from "framer-motion";

interface Props {
  gano: boolean;
  stats: { disparos: number; impactos: number; tiempo: string };
  onMenuPrincipal: () => void;
  onJugarDeNuevo: () => void;
  rival?: string;
  motivo?: string;
}

export default function PantallaVictoria({ gano, stats, onMenuPrincipal, onJugarDeNuevo, rival, motivo }: Props) {
  const precision = stats.disparos > 0 ? Math.round((stats.impactos / stats.disparos) * 100) : 0;

  return (
    <div style={{
      position:"fixed", top:0, left:0, right:0, bottom:0,
      background:"rgba(0,0,0,0.88)",
      display:"flex", alignItems:"center", justifyContent:"center",
      zIndex:9999, backdropFilter:"blur(8px)",
    }}>
      <motion.div
        initial={{ scale:0.3, opacity:0, y:80 }}
        animate={{ scale:1, opacity:1, y:0 }}
        transition={{ type:"spring", damping:12, delay:0.1 }}
        style={{
          background:"linear-gradient(135deg,#0a0e1a,#0d1b2a,#112240)",
          border:`2px solid ${gano?"#ffd700":"#f44336"}`,
          borderRadius:"24px", padding:"48px 40px",
          textAlign:"center", maxWidth:"460px", width:"90%",
          boxShadow: gano
            ? "0 0 80px rgba(255,215,0,0.5), 0 0 160px rgba(255,215,0,0.15)"
            : "0 0 80px rgba(244,67,54,0.5)",
          position:"relative", overflow:"hidden",
          fontFamily:"'Courier New',monospace",
        }}
      >
        {/* Confetti solo si gano */}
        {gano && Array.from({length:24}).map((_,i)=>(
          <motion.div key={i}
            animate={{ y:[0,-300], x:[(Math.random()-0.5)*300], opacity:[1,0], scale:[1,0] }}
            transition={{ duration:2+Math.random()*2, repeat:Infinity, delay:Math.random()*2 }}
            style={{
              position:"absolute", bottom:"10%", left:`${Math.random()*100}%`,
              width:"8px", height:"8px", borderRadius:"50%",
              background:["#ffd700","#ff6b35","#2196f3","#4caf50","#e91e63"][Math.floor(Math.random()*5)],
              pointerEvents:"none",
            }}
          />
        ))}

        {/* TROFEO o CALAVERA */}
        {gano ? (
          <motion.div
            animate={{
              scale:[1,1.12,1],
              filter:[
                "drop-shadow(0 0 15px #ffd700)",
                "drop-shadow(0 0 40px #ffd700) drop-shadow(0 0 80px #ff8c00)",
                "drop-shadow(0 0 15px #ffd700)",
              ],
            }}
            transition={{ duration:2, repeat:Infinity }}
            style={{ fontSize:"100px", lineHeight:1, marginBottom:"16px", display:"block" }}
          >
            🏆
          </motion.div>
        ) : (
          <motion.div
            animate={{ rotate:[0,-8,8,0] }}
            transition={{ duration:1.5, repeat:Infinity }}
            style={{ fontSize:"100px", lineHeight:1, marginBottom:"16px", display:"block" }}
          >
            💀
          </motion.div>
        )}

        {/* TITULO */}
        <motion.h1
          initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
          style={{
            fontSize:"40px", fontWeight:"900", letterSpacing:"5px",
            color: gano?"#ffd700":"#f44336",
            textShadow: gano?"0 0 30px rgba(255,215,0,0.9)":"0 0 30px rgba(244,67,54,0.9)",
            marginBottom:"8px",
          }}
        >
          {gano ? "¡VICTORIA!" : "¡DERROTA!"}
        </motion.h1>

        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.6 }}
          style={{ color:"#90caf9", fontSize:"14px", marginBottom:"28px", letterSpacing:"1px" }}>
          {motivo
            ? motivo
            : gano
              ? (rival ? `🎉 Has hundido toda la flota de ${rival}` : "🎉 Has hundido toda la flota enemiga")
              : (rival ? `💥 ${rival} ha hundido toda tu flota` : "💥 La IA ha hundido toda tu flota")}
        </motion.p>

        {/* STATS */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.7 }}
          style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"14px", padding:"20px", marginBottom:"28px" }}>
          {[
            { icon:"⏱", label:"Tiempo de partida", value: stats.tiempo },
            { icon:"🎯", label:"Disparos realizados", value: String(stats.disparos) },
            { icon:"💥", label:"Impactos",            value: `${stats.impactos} (${precision}%)` },
          ].map((s,i)=>(
            <motion.div key={i}
              initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.8+i*0.12 }}
              style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:i<2?"1px solid rgba(255,255,255,0.05)":"none" }}>
              <span style={{ color:"#90caf9", fontSize:"13px" }}>{s.icon} {s.label}</span>
              <span style={{ color:"white", fontWeight:"700", fontSize:"14px" }}>{s.value}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* BOTONES */}
        <div style={{ display:"flex", gap:"12px" }}>
          <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onMenuPrincipal}
            style={{ flex:1, padding:"14px", background:"linear-gradient(135deg,#1565c0,#2196f3)", border:"1px solid rgba(33,150,243,0.5)", borderRadius:"10px", color:"white", fontSize:"12px", fontWeight:"800", cursor:"pointer", letterSpacing:"1px" }}>
            🏠 MENÚ
          </motion.button>
          <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onJugarDeNuevo}
            style={{ flex:1, padding:"14px", background:"linear-gradient(135deg,#2e7d32,#4caf50)", border:"1px solid rgba(76,175,80,0.5)", borderRadius:"10px", color:"white", fontSize:"12px", fontWeight:"800", cursor:"pointer", letterSpacing:"1px" }}>
            🔄 JUGAR DE NUEVO
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
