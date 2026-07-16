"use client";
import { motion } from "framer-motion";

interface Props {
  onVolver: () => void;
}

const RANKING_DATA = [
  { pos:1, nombre:"AdmiralStorm",  victorias:47, derrotas:8,  precision:78, racha:12 },
  { pos:2, nombre:"CapitanNeptuno", victorias:39, derrotas:11, precision:71, racha:5 },
  { pos:3, nombre:"SeaWolf_99",    victorias:35, derrotas:14, precision:69, racha:3 },
  { pos:4, nombre:"TorpedoMax",    victorias:31, derrotas:16, precision:65, racha:2 },
  { pos:5, nombre:"KrakenHunter",  victorias:28, derrotas:19, precision:62, racha:1 },
  { pos:6, nombre:"NavyGhost",     victorias:24, derrotas:21, precision:58, racha:0 },
  { pos:7, nombre:"BlueAnchor",    victorias:20, derrotas:23, precision:55, racha:0 },
  { pos:8, nombre:"Tú",            victorias:12, derrotas:9,  precision:52, racha:1 },
];

export default function Ranking({ onVolver }: Props) {
  const medallas: Record<number,string> = {1:"🥇",2:"🥈",3:"🥉"};

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#070d1a,#0a1628,#0d1f3c)", fontFamily:"'Courier New',monospace", padding:"24px", display:"flex", flexDirection:"column", alignItems:"center" }}>

      <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} style={{ textAlign:"center", marginBottom:"24px" }}>
        <div style={{ fontSize:"48px", marginBottom:"8px" }}>🏆</div>
        <h1 style={{ fontSize:"28px", fontWeight:"900", color:"white", letterSpacing:"6px", marginBottom:"6px" }}>RANKING GLOBAL</h1>
        <div style={{ color:"#546e7a", fontSize:"12px", letterSpacing:"2px" }}>TOP COMANDANTES DE LA FLOTA</div>
      </motion.div>

      <div style={{ width:"100%", maxWidth:"760px", background:"rgba(8,15,30,0.85)", border:"1px solid rgba(33,150,243,0.15)", borderRadius:"16px", overflow:"hidden" }}>

        {/* HEADER TABLA */}
        <div style={{ display:"grid", gridTemplateColumns:"60px 1fr 90px 90px 90px 80px", padding:"14px 20px", background:"rgba(33,150,243,0.08)", borderBottom:"1px solid rgba(33,150,243,0.15)" }}>
          {["#","JUGADOR","VICTORIAS","DERROTAS","PRECISIÓN","RACHA"].map((h,i)=>(
            <div key={i} style={{ color:"#2196f3", fontSize:"10px", fontWeight:"900", letterSpacing:"2px", textAlign:i===1?"left":"center" }}>{h}</div>
          ))}
        </div>

        {/* FILAS */}
        {RANKING_DATA.map((row,i)=>{
          const esUsuario = row.nombre==="Tú";
          return (
            <motion.div key={row.pos}
              initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.05 }}
              whileHover={{ background:"rgba(33,150,243,0.05)" }}
              style={{
                display:"grid", gridTemplateColumns:"60px 1fr 90px 90px 90px 80px",
                padding:"14px 20px", alignItems:"center",
                borderBottom: i<RANKING_DATA.length-1?"1px solid rgba(255,255,255,0.04)":"none",
                background: esUsuario?"rgba(76,175,80,0.06)":"transparent",
                border: esUsuario?"1px solid rgba(76,175,80,0.3)":"none",
              }}>
              <div style={{ fontSize: row.pos<=3?"22px":"14px", fontWeight:"900", color: row.pos<=3?"#ffd700":"#546e7a", textAlign:"center" }}>
                {medallas[row.pos] || `#${row.pos}`}
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                <div style={{
                  width:"32px", height:"32px", borderRadius:"50%",
                  background: esUsuario ? "linear-gradient(135deg,#2e7d32,#4caf50)" : "linear-gradient(135deg,#1565c0,#2196f3)",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:"14px", flexShrink:0,
                }}>
                  {esUsuario ? "😎" : "⚓"}
                </div>
                <span style={{ color: esUsuario?"#4caf50":"white", fontWeight: esUsuario?"900":"700", fontSize:"13px" }}>
                  {row.nombre} {esUsuario && "(TÚ)"}
                </span>
              </div>
              <div style={{ textAlign:"center", color:"#4caf50", fontWeight:"800", fontSize:"13px" }}>{row.victorias}</div>
              <div style={{ textAlign:"center", color:"#f44336", fontWeight:"800", fontSize:"13px" }}>{row.derrotas}</div>
              <div style={{ textAlign:"center", color:"#90caf9", fontWeight:"800", fontSize:"13px" }}>{row.precision}%</div>
              <div style={{ textAlign:"center", display:"flex", alignItems:"center", justifyContent:"center", gap:"4px" }}>
                {row.racha>0 ? (
                  <>
                    <span style={{ fontSize:"13px" }}>🔥</span>
                    <span style={{ color:"#ff9800", fontWeight:"900", fontSize:"13px" }}>{row.racha}</span>
                  </>
                ) : (
                  <span style={{ color:"#37474f", fontSize:"12px" }}>—</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* INFO ADICIONAL */}
      <div style={{ display:"flex", gap:"14px", marginTop:"20px", flexWrap:"wrap", justifyContent:"center" }}>
        {[
          { icon:"🎮", label:"PARTIDAS HOY", value:"1,248" },
          { icon:"⚡", label:"EN LÍNEA AHORA", value:"312" },
          { icon:"🏅", label:"TU MEJOR RACHA", value:"3 victorias" },
        ].map((s,i)=>(
          <motion.div key={i} whileHover={{y:-3,scale:1.03}}
            style={{ padding:"14px 22px", background:"rgba(33,150,243,0.05)", border:"1px solid rgba(33,150,243,0.15)", borderRadius:"12px", textAlign:"center" }}>
            <div style={{ fontSize:"18px", marginBottom:"4px" }}>{s.icon}</div>
            <div style={{ fontSize:"16px", fontWeight:"900", color:"white" }}>{s.value}</div>
            <div style={{ fontSize:"9px", color:"#546e7a", letterSpacing:"2px" }}>{s.label}</div>
          </motion.div>
        ))}
      </div>

      <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}} onClick={onVolver}
        style={{ marginTop:"28px", padding:"13px 36px", borderRadius:"10px", cursor:"pointer",
          background:"linear-gradient(135deg,#1565c0,#2196f3)", border:"1px solid rgba(33,150,243,0.5)",
          color:"white", fontSize:"12px", fontWeight:"800", letterSpacing:"2px", fontFamily:"'Courier New',monospace" }}>
        ← VOLVER AL MENÚ
      </motion.button>
    </div>
  );
}
