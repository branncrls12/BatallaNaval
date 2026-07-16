"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useTheme, TEMAS, Dificultad } from "@/components/ThemeContext";
import MusicaFondo from "@/components/MusicaFondo";

interface Props {
  onJugar: (tiempoPartida: number) => void;
  onRanking: () => void;
  onDosJugadores: () => void;
}

function ModalJugar({ onJugar, onClose, color, colorLight }: { onJugar:(t:number)=>void; onClose:()=>void; color:string; colorLight:string }) {
  const [tiempo, setTiempo] = useState(8);
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      onClick={onClose}
      style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:9999, backdropFilter:"blur(8px)" }}>
      <motion.div initial={{scale:0.7,opacity:0,y:40}} animate={{scale:1,opacity:1,y:0}} exit={{scale:0.7,opacity:0}}
        transition={{type:"spring",damping:14}}
        onClick={e=>e.stopPropagation()}
        style={{ background:"linear-gradient(135deg,#0a0e1a,#0d1f3c)", border:`2px solid ${color}66`, borderRadius:"20px", padding:"36px", minWidth:"360px", fontFamily:"'Courier New',monospace", boxShadow:`0 0 60px ${color}40` }}>

        <div style={{ textAlign:"center", marginBottom:"24px" }}>
          <div style={{ fontSize:"42px", marginBottom:"6px" }}>⚓</div>
          <h2 style={{ fontSize:"18px", fontWeight:"900", color:"white", letterSpacing:"4px" }}>CONFIGURAR PARTIDA</h2>
        </div>

        <div style={{ color:"#546e7a", fontSize:"11px", letterSpacing:"2px", marginBottom:"12px" }}>⏳ TIEMPO MÁXIMO DE PARTIDA</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:"8px", marginBottom:"16px" }}>
          {[2,3,5,8].map(t=>(
            <motion.button key={t} whileHover={{scale:1.06}} whileTap={{scale:0.95}}
              onClick={()=>setTiempo(t)}
              style={{
                padding:"14px 8px", borderRadius:"10px", cursor:"pointer", fontFamily:"'Courier New',monospace", fontWeight:"900", fontSize:"14px",
                background: tiempo===t?`linear-gradient(135deg,${colorLight},${color})`:"rgba(255,255,255,0.03)",
                border: tiempo===t?`1px solid ${color}aa`:"1px solid rgba(255,255,255,0.08)",
                color: tiempo===t?"white":"#546e7a",
                boxShadow: tiempo===t?`0 0 16px ${color}66`:"none",
              }}>
              {t} min
            </motion.button>
          ))}
        </div>
        <div style={{ color, fontSize:"11px", marginBottom:"24px", letterSpacing:"1px", textAlign:"center" }}>
          Elegido: <span style={{color:"white",fontWeight:"900"}}>{tiempo} minutos</span> — Si no terminas, ¡pierdes!
        </div>

        <motion.button whileHover={{scale:1.04,boxShadow:`0 0 40px ${color}99`}} whileTap={{scale:0.96}}
          onClick={()=>onJugar(tiempo)}
          style={{ width:"100%", padding:"16px", borderRadius:"12px", cursor:"pointer", background:`linear-gradient(135deg,${colorLight},${color})`, border:`2px solid ${color}99`, color:"white", fontSize:"15px", fontWeight:"900", letterSpacing:"4px", fontFamily:"'Courier New',monospace" }}>
          ▶ COMENZAR BATALLA
        </motion.button>

        <button onClick={onClose} style={{ width:"100%", marginTop:"10px", padding:"10px", borderRadius:"10px", cursor:"pointer", background:"transparent", border:"1px solid rgba(255,255,255,0.08)", color:"#546e7a", fontSize:"11px", letterSpacing:"2px", fontFamily:"'Courier New',monospace" }}>
          CANCELAR
        </button>
      </motion.div>
    </motion.div>
  );
}

function ModalOpciones({ onClose, color, colorLight }: { onClose:()=>void; color:string; colorLight:string }) {
  const { tema, setTemaId, dificultad, setDificultad } = useTheme();
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      onClick={onClose}
      style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.78)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,backdropFilter:"blur(8px)",padding:"20px" }}>
      <motion.div initial={{scale:0.7,opacity:0,y:40}} animate={{scale:1,opacity:1,y:0}} exit={{scale:0.7,opacity:0}}
        transition={{type:"spring",damping:14}}
        onClick={e=>e.stopPropagation()}
        style={{ background:"linear-gradient(135deg,#0a0e1a,#112240)",border:`2px solid ${color}66`,borderRadius:"20px",padding:"36px",maxWidth:"460px",width:"100%",fontFamily:"'Courier New',monospace",boxShadow:`0 0 60px ${color}33` }}>
        <h2 style={{fontSize:"20px",fontWeight:"900",color:"white",letterSpacing:"4px",marginBottom:"28px",textAlign:"center"}}>⚙ OPCIONES</h2>

        {/* TEMAS */}
        <div style={{marginBottom:"26px"}}>
          <div style={{color:"#546e7a",fontSize:"11px",letterSpacing:"2px",marginBottom:"12px"}}>🎨 TEMA DE COLOR</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
            {TEMAS.map(t=>(
              <motion.button key={t.id} whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                onClick={()=>setTemaId(t.id)}
                style={{
                  padding:"12px",borderRadius:"10px",cursor:"pointer",fontFamily:"'Courier New',monospace",fontWeight:"700",fontSize:"12px",
                  display:"flex",alignItems:"center",gap:"8px",
                  background: tema.id===t.id?`${t.primary}22`:"rgba(255,255,255,0.03)",
                  border: tema.id===t.id?`1px solid ${t.primary}`:"1px solid rgba(255,255,255,0.08)",
                  color: tema.id===t.id?"white":"#90caf9",
                }}>
                <div style={{width:"16px",height:"16px",borderRadius:"50%",background:t.primary,boxShadow:tema.id===t.id?`0 0 10px ${t.primary}`:"none"}}/>
                {t.nombre}
              </motion.button>
            ))}
          </div>
        </div>

        {/* DIFICULTAD */}
        <div style={{marginBottom:"28px"}}>
          <div style={{color:"#546e7a",fontSize:"11px",letterSpacing:"2px",marginBottom:"12px"}}>🤖 DIFICULTAD DE LA IA</div>
          <div style={{display:"flex",gap:"8px"}}>
            {([["facil","🟢","FÁCIL"],["normal","🟡","NORMAL"],["dificil","🔴","DIFÍCIL"]] as [Dificultad,string,string][]).map(([d,emoji,label])=>(
              <motion.button key={d} whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={()=>setDificultad(d)}
                style={{ flex:1,padding:"12px",borderRadius:"8px",cursor:"pointer",fontFamily:"'Courier New',monospace",fontWeight:"700",fontSize:"11px",
                  background:dificultad===d?`linear-gradient(135deg,${colorLight},${color})`:"rgba(255,255,255,0.03)",
                  border:dificultad===d?`1px solid ${color}aa`:"1px solid rgba(255,255,255,0.08)",
                  color:dificultad===d?"white":"#546e7a" }}>
                {emoji} {label}
              </motion.button>
            ))}
          </div>
          <div style={{color:"#37474f",fontSize:"10px",marginTop:"8px",lineHeight:"1.5"}}>
            {dificultad==="facil" && "La IA dispara de forma más aleatoria, ideal para principiantes."}
            {dificultad==="normal" && "La IA usa estrategia de caza al impactar un barco."}
            {dificultad==="dificil" && "La IA caza de forma más agresiva y precisa tras cada impacto."}
          </div>
        </div>

        <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}} onClick={onClose}
          style={{ width:"100%",padding:"13px",borderRadius:"10px",cursor:"pointer",background:`linear-gradient(135deg,${colorLight},${color})`,border:`1px solid ${color}99`,color:"white",fontSize:"13px",fontWeight:"800",letterSpacing:"2px",fontFamily:"'Courier New',monospace" }}>
          ✓ GUARDAR Y CERRAR
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function ModalComoJugar({ onClose, color, colorLight }: { onClose:()=>void; color:string; colorLight:string }) {
  const pasos = [
    { icon:"🚢", titulo:"1. COLOCA TUS BARCOS", desc:"Selecciona cada barco y colócalo en tu tablero. Puedes orientarlos horizontal o vertical, o usar la colocación aleatoria." },
    { icon:"🎯", titulo:"2. DISPARA AL ENEMIGO", desc:"Haz click en cualquier celda del tablero enemigo para disparar. Tienes 30 segundos por turno." },
    { icon:"🤖", titulo:"3. LA IA RESPONDE", desc:"Después de tu disparo, la IA realiza su ataque automáticamente, usando estrategia para hundir tus barcos." },
    { icon:"⏳", titulo:"4. TIEMPO LÍMITE DE PARTIDA", desc:"Elige cuántos minutos dura la partida en total. Si el tiempo se agota antes de hundir la flota enemiga, ¡pierdes!" },
    { icon:"💥", titulo:"5. HUNDE LA FLOTA", desc:"Impacta todas las celdas de un barco para hundirlo. Quien hunda toda la flota enemiga primero, gana." },
    { icon:"🏆", titulo:"6. ¡VICTORIA!", desc:"Hunde los 5 barcos enemigos: Portaaviones(5), Acorazado(4), Destructor(3), Submarino(3) y Patrullero(2)." },
  ];
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      onClick={onClose}
      style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.78)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,backdropFilter:"blur(8px)",padding:"20px" }}>
      <motion.div initial={{scale:0.7,opacity:0,y:40}} animate={{scale:1,opacity:1,y:0}} exit={{scale:0.7,opacity:0}}
        transition={{type:"spring",damping:14}}
        onClick={e=>e.stopPropagation()}
        style={{ background:"linear-gradient(135deg,#0a0e1a,#112240)",border:`2px solid ${color}66`,borderRadius:"20px",padding:"36px",maxWidth:"520px",width:"100%",fontFamily:"'Courier New',monospace",boxShadow:`0 0 60px ${color}33`,maxHeight:"88vh",overflowY:"auto" }}>
        <h2 style={{fontSize:"20px",fontWeight:"900",color:"white",letterSpacing:"4px",marginBottom:"28px",textAlign:"center"}}>❓ CÓMO JUGAR</h2>
        <div style={{display:"flex",flexDirection:"column",gap:"14px",marginBottom:"28px"}}>
          {pasos.map((p,i)=>(
            <motion.div key={i} initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} transition={{delay:i*0.06}}
              style={{ display:"flex",gap:"14px",alignItems:"flex-start",padding:"14px",background:"rgba(255,255,255,0.03)",border:`1px solid ${color}22`,borderRadius:"10px" }}>
              <span style={{fontSize:"28px",lineHeight:1,flexShrink:0}}>{p.icon}</span>
              <div>
                <div style={{color,fontSize:"11px",fontWeight:"900",letterSpacing:"2px",marginBottom:"4px"}}>{p.titulo}</div>
                <div style={{color:"#90caf9",fontSize:"12px",lineHeight:"1.6"}}>{p.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
        <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}} onClick={onClose}
          style={{ width:"100%",padding:"13px",borderRadius:"10px",cursor:"pointer",background:`linear-gradient(135deg,${colorLight},${color})`,border:`1px solid ${color}99`,color:"white",fontSize:"13px",fontWeight:"800",letterSpacing:"2px",fontFamily:"'Courier New',monospace" }}>
          ✓ ENTENDIDO
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function BarcoFlotante({ left, delay, size, emoji }: { left:string; delay:number; size:string; emoji:string }) {
  return (
    <motion.div
      animate={{ y:[0,-10,0], rotate:[-3,3,-3] }}
      transition={{ duration:4+delay, repeat:Infinity, ease:"easeInOut", delay }}
      style={{ position:"absolute", bottom:"18px", left, fontSize:size, filter:"drop-shadow(0 4px 12px rgba(0,0,0,0.5))", zIndex:2 }}>
      {emoji}
    </motion.div>
  );
}

function Olas({ color }: { color:string }) {
  return (
    <div style={{ position:"absolute", bottom:0, left:0, right:0, height:"140px", overflow:"hidden", zIndex:1 }}>
      <motion.svg viewBox="0 0 1200 120" preserveAspectRatio="none"
        animate={{ x:[0,-1200] }} transition={{ duration:18, repeat:Infinity, ease:"linear" }}
        style={{ position:"absolute", bottom:0, width:"2400px", height:"100%" }}>
        <path d="M0,40 C150,80 350,0 600,40 C850,80 1050,0 1200,40 L1200,120 L0,120 Z" fill={`${color}1A`}/>
      </motion.svg>
      <motion.svg viewBox="0 0 1200 120" preserveAspectRatio="none"
        animate={{ x:[-1200,0] }} transition={{ duration:24, repeat:Infinity, ease:"linear" }}
        style={{ position:"absolute", bottom:0, width:"2400px", height:"100%" }}>
        <path d="M0,60 C200,100 400,20 600,60 C800,100 1000,20 1200,60 L1200,120 L0,120 Z" fill={`${color}2E`}/>
      </motion.svg>
      <motion.svg viewBox="0 0 1200 120" preserveAspectRatio="none"
        animate={{ x:[0,-1200] }} transition={{ duration:14, repeat:Infinity, ease:"linear" }}
        style={{ position:"absolute", bottom:0, width:"2400px", height:"100%" }}>
        <path d="M0,80 C180,110 380,50 600,80 C820,110 1020,50 1200,80 L1200,120 L0,120 Z" fill={`${color}47`}/>
      </motion.svg>
    </div>
  );
}

function Burbujas({ left }: { left:string }) {
  return (
    <>
      {[0,1,2].map(i=>(
        <motion.div key={i}
          animate={{ y:[0,-60], opacity:[0.6,0], x:[0,(i-1)*8] }}
          transition={{ duration:3, repeat:Infinity, delay:i*1, ease:"easeOut" }}
          style={{ position:"absolute", bottom:"40px", left, width:`${6-i}px`, height:`${6-i}px`, borderRadius:"50%", background:"rgba(255,255,255,0.4)", zIndex:1 }}/>
      ))}
    </>
  );
}

export default function MenuPrincipal({ onJugar, onRanking, onDosJugadores }: Props) {
  const [modalJugar, setModalJugar] = useState(false);
  const [modalOpciones, setModalOpciones] = useState(false);
  const [modalComoJugar, setModalComoJugar] = useState(false);
  const { tema, dificultad } = useTheme();
  const color = tema.primary;
  const colorLight = tema.primaryLight;

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(180deg,${tema.bg1},${tema.bg2},${tema.bg3})`, fontFamily:"'Courier New',monospace", display:"flex", flexDirection:"column", position:"relative", overflow:"hidden", transition:"background 0.5s ease" }}>

      {/* NAVBAR */}
      <div style={{
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"18px 24px", background:"rgba(5,10,20,0.85)",
        borderBottom:`1px solid ${color}26`,
        backdropFilter:"blur(10px)", position:"relative", zIndex:10,
        flexWrap:"wrap", gap:"16px",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:"14px" }}>
          <motion.div animate={{ rotate:[0,-8,8,0] }} transition={{ duration:3, repeat:Infinity }}
            style={{ fontSize:"40px" }}>⚓</motion.div>
          <div>
            <div style={{ fontSize:"24px", fontWeight:"900", color:"white", letterSpacing:"6px", lineHeight:1.1 }}>BATALLA NAVAL</div>
            <div style={{ display:"flex", alignItems:"center", gap:"6px", marginTop:"4px" }}>
              <div style={{ width:"7px", height:"7px", borderRadius:"50%", background:"#4caf50", boxShadow:"0 0 8px #4caf50" }}/>
              <span style={{ color:"#546e7a", fontSize:"10px", letterSpacing:"3px" }}>SISTEMA ACTIVO · v2.0</span>
            </div>
          </div>
        </div>

        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap" }}>
          {[
            { icon:"👥", label:"2 JUGADORES", action:onDosJugadores },
            { icon:"🏆", label:"RANKING", action:onRanking },
            { icon:"⚙", label:"OPCIONES", action:()=>setModalOpciones(true) },
            { icon:"❓", label:"CÓMO JUGAR", action:()=>setModalComoJugar(true) },
          ].map((item,i)=>(
            <motion.button key={i} whileHover={{y:-3,scale:1.04}} whileTap={{scale:0.96}} onClick={item.action}
              style={{ display:"flex", alignItems:"center", gap:"8px", padding:"12px 18px", borderRadius:"10px", cursor:"pointer",
                border:"1px solid rgba(255,255,255,0.07)", background:"rgba(255,255,255,0.02)",
                color:"#90caf9", fontSize:"12px", fontWeight:"700", letterSpacing:"1px" }}>
              <span style={{ fontSize:"15px" }}>{item.icon}</span>{item.label}
            </motion.button>
          ))}
        </div>

        <motion.button whileHover={{ scale:1.05, boxShadow:`0 0 35px ${color}99` }} whileTap={{ scale:0.96 }}
          onClick={()=>setModalJugar(true)}
          style={{ display:"flex", alignItems:"center", gap:"10px", padding:"14px 28px", borderRadius:"12px", cursor:"pointer",
            background:`linear-gradient(135deg,${colorLight},${color})`, border:`2px solid ${color}99`,
            color:"white", fontSize:"14px", fontWeight:"900", letterSpacing:"3px",
            boxShadow:`0 0 24px ${color}66` }}>
          ▶ JUGAR CON IA
        </motion.button>

        <motion.button whileHover={{x:3}} whileTap={{scale:0.97}} onClick={()=>window.close()}
          style={{ display:"flex", alignItems:"center", gap:"8px", padding:"12px 18px", borderRadius:"10px", cursor:"pointer",
            border:"1px solid rgba(244,67,54,0.35)", background:"rgba(244,67,54,0.06)",
            color:"#ef5350", fontSize:"12px", fontWeight:"700", letterSpacing:"1px" }}>
          🚪 SALIR
        </motion.button>
      </div>

      {/* CONTENIDO CENTRAL */}
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", padding:"40px 20px" }}>

        {Array.from({length:40}).map((_,i)=>(
          <motion.div key={i}
            animate={{ opacity:[0.1,0.6,0.1] }}
            transition={{ duration:2+Math.random()*3, repeat:Infinity, delay:Math.random()*3 }}
            style={{ position:"absolute", top:`${Math.random()*60}%`, left:`${Math.random()*100}%`,
              width:"2px", height:"2px", borderRadius:"50%", background:"white", zIndex:0 }}/>
        ))}

        <div style={{ display:"flex", flexWrap:"wrap", alignItems:"center", justifyContent:"center", gap:"60px", zIndex:5, maxWidth:"1200px" }}>

          {/* RADAR */}
          <motion.div initial={{opacity:0,scale:0.8}} animate={{opacity:1,scale:1}} style={{ width:"260px", height:"260px", position:"relative" }}>
            <svg viewBox="0 0 200 200" style={{ width:"100%", height:"100%" }}>
              <circle cx="100" cy="100" r="90" fill="rgba(0,20,40,0.85)"/>
              {[95,65,35].map((r,i)=>(
                <circle key={i} cx="100" cy="100" r={r} fill="none" stroke={`${color}${i===0?"40":i===1?"33":"26"}`} strokeWidth="1"/>
              ))}
              <line x1="5" y1="100" x2="195" y2="100" stroke={`${color}1F`} strokeWidth="1"/>
              <line x1="100" y1="5" x2="100" y2="195" stroke={`${color}1F`} strokeWidth="1"/>
              <text x="130" y="75" fontSize="10" fill="#4caf50">▲</text>
              <text x="70" y="130" fontSize="10" fill={color}>▲</text>
              <text x="115" y="140" fontSize="8" fill="#f44336">●</text>
            </svg>
            <motion.div animate={{ rotate:360 }} transition={{ duration:3, repeat:Infinity, ease:"linear" }}
              style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%" }}>
              <svg viewBox="0 0 200 200" style={{ width:"100%", height:"100%" }}>
                <defs>
                  <radialGradient id="sweepMain" cx="50%" cy="50%">
                    <stop offset="0%" stopColor={`${color}00`}/>
                    <stop offset="100%" stopColor={`${color}59`}/>
                  </radialGradient>
                </defs>
                <path d="M100,100 L100,10 A90,90 0 0,1 190,100 Z" fill="url(#sweepMain)"/>
                <line x1="100" y1="100" x2="100" y2="10" stroke={color} strokeWidth="2.5" opacity="0.9"/>
              </svg>
            </motion.div>
            <motion.div animate={{ opacity:[0,1,0], scale:[0.8,1.3,0.8] }} transition={{ duration:2, repeat:Infinity, delay:0.5 }}
              style={{ position:"absolute", top:"52%", left:"60%", width:"7px", height:"7px", borderRadius:"50%", background:"#4caf50", boxShadow:"0 0 10px #4caf50" }}/>
            <div style={{ position:"absolute", bottom:"-28px", left:"50%", transform:"translateX(-50%)", fontSize:"10px", color, letterSpacing:"3px", whiteSpace:"nowrap", background:`${color}1A`, padding:"4px 14px", borderRadius:"10px", border:`1px solid ${color}33` }}>
              RADAR ACTIVO
            </div>
          </motion.div>

          {/* INFO CENTRAL */}
          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} style={{ textAlign:"center" }}>
            <motion.div animate={{ y:[0,-6,0] }} transition={{ duration:3, repeat:Infinity }} style={{ fontSize:"56px", marginBottom:"12px" }}>
              🚢
            </motion.div>
            <div style={{ fontSize:"50px", fontWeight:"900", color:"white", letterSpacing:"10px", marginBottom:"10px" }}>
              ⚓ BATALLA NAVAL
            </div>
            <div style={{ color:"#546e7a", fontSize:"13px", letterSpacing:"6px", marginBottom:"36px" }}>
              HUNDE LA FLOTA ENEMIGA
            </div>

            {/* STATS */}
            <div style={{ display:"flex", gap:"14px", justifyContent:"center", marginBottom:"36px", flexWrap:"wrap" }}>
              {[
                {v:"5",l:"BARCOS",icon:"🚢"},
                {v:"10×10",l:"GRID",icon:"🗺"},
                {v:"30s",l:"TURNO",icon:"⏱"},
                {v:dificultad==="facil"?"FÁCIL":dificultad==="dificil"?"DIFÍCIL":"NORMAL",l:"DIFICULTAD IA",icon:"🤖"},
              ].map((s,i)=>(
                <motion.div key={i} whileHover={{y:-4,scale:1.06}} transition={{type:"spring",damping:10}}
                  style={{ padding:"16px 22px", background:`${color}0D`, border:`1px solid ${color}26`, borderRadius:"14px", textAlign:"center", minWidth:"78px" }}>
                  <div style={{ fontSize:"22px", marginBottom:"6px" }}>{s.icon}</div>
                  <div style={{ fontSize:"18px", fontWeight:"900", color:"white" }}>{s.v}</div>
                  <div style={{ fontSize:"9px", color:"#546e7a", letterSpacing:"2px" }}>{s.l}</div>
                </motion.div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale:1.07, boxShadow:`0 0 50px ${color}b3` }}
              whileTap={{ scale:0.96 }} onClick={()=>setModalJugar(true)}
              style={{ padding:"20px 64px", fontSize:"19px", fontWeight:"900", letterSpacing:"6px", cursor:"pointer", borderRadius:"16px",
                background:`linear-gradient(135deg,${colorLight},${color})`, border:`2px solid ${color}99`,
                color:"white", boxShadow:`0 0 40px ${color}80`, fontFamily:"'Courier New',monospace" }}>
              ▶ JUGAR CON IA
            </motion.button>

            <div style={{ marginTop:"18px", color:"#263238", fontSize:"11px", letterSpacing:"2px" }}>
              Elige el tiempo de partida al presionar JUGAR
            </div>
          </motion.div>
        </div>
      </div>

      {/* MAR ANIMADO */}
      <div style={{ position:"relative", height:"140px", background:`linear-gradient(180deg,${color}08,${tema.bg1}e6)`, overflow:"hidden", borderTop:`1px solid ${color}26` }}>
        <Olas color={color}/>
        <BarcoFlotante left="8%"  delay={0}   size="38px" emoji="🚢"/>
        <BarcoFlotante left="25%" delay={1.2} size="28px" emoji="⛵"/>
        <BarcoFlotante left="48%" delay={0.6} size="44px" emoji="🛳"/>
        <BarcoFlotante left="70%" delay={1.8} size="32px" emoji="🚤"/>
        <BarcoFlotante left="88%" delay={0.9} size="36px" emoji="⚓"/>
        <motion.div animate={{ x:[-100,1400] }} transition={{ duration:30, repeat:Infinity, ease:"linear" }}
          style={{ position:"absolute", bottom:"55px", fontSize:"26px", opacity:0.6, zIndex:1 }}>
          🤿
        </motion.div>
        <Burbujas left="15%"/>
        <Burbujas left="55%"/>
        <Burbujas left="80%"/>
      </div>

      <AnimatePresence>
        {modalJugar && <ModalJugar onJugar={onJugar} onClose={()=>setModalJugar(false)} color={color} colorLight={colorLight}/>}
        {modalOpciones && <ModalOpciones onClose={()=>setModalOpciones(false)} color={color} colorLight={colorLight}/>}
        {modalComoJugar && <ModalComoJugar onClose={()=>setModalComoJugar(false)} color={color} colorLight={colorLight}/>}
      </AnimatePresence>
    </div>
  );
}



