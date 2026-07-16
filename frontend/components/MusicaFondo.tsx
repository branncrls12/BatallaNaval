"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function MusicaFondo() {
  const [playing, setPlaying] = useState(false);
  const [volumen, setVolumen] = useState(0.3);
  const [mostrarControl, setMostrarControl] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio("/musica.mp3");
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;
    return () => { audio.pause(); };
  }, []);

  useEffect(() => {
    if(audioRef.current) audioRef.current.volume = volumen;
  }, [volumen]);

  const togglePlay = () => {
    if(!audioRef.current) return;
    if(playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().catch(()=>{});
      setPlaying(true);
    }
  };

  return (
    <div style={{
      position:"fixed", bottom:"24px", right:"24px", zIndex:99999,
      fontFamily:"'Courier New',monospace",
      display:"flex", flexDirection:"column", alignItems:"flex-end",
    }}>
      {mostrarControl && (
        <motion.div
          initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
          style={{
            background:"linear-gradient(135deg,#0a0e1a,#112240)",
            border:"1px solid rgba(33,150,243,0.4)",
            borderRadius:"12px", padding:"14px 16px",
            marginBottom:"10px", minWidth:"190px",
            boxShadow:"0 8px 32px rgba(0,0,0,0.7)",
          }}
        >
          <div style={{ color:"#2196f3", fontSize:"10px", letterSpacing:"2px", marginBottom:"10px" }}>🎵 MÚSICA DE FONDO</div>
          <input type="range" min={0} max={1} step={0.05} value={volumen}
            onChange={e=>setVolumen(Number(e.target.value))}
            style={{ width:"100%", accentColor:"#2196f3", cursor:"pointer" }}/>
          <div style={{ color:"#546e7a", fontSize:"10px", textAlign:"center", marginTop:"6px" }}>
            Volumen: {Math.round(volumen*100)}%
          </div>
        </motion.div>
      )}

      <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
        <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.95}}
          onClick={()=>setMostrarControl(v=>!v)}
          style={{
            width:"40px", height:"40px", borderRadius:"50%", cursor:"pointer",
            background:"rgba(33,150,243,0.2)",
            border:"2px solid rgba(33,150,243,0.5)",
            color:"white", fontSize:"16px",
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow:"0 0 12px rgba(33,150,243,0.3)",
          }}>
          🎚
        </motion.button>

        <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.95}}
          onClick={togglePlay}
          style={{
            width:"52px", height:"52px", borderRadius:"50%", cursor:"pointer",
            background: playing
              ? "linear-gradient(135deg,#1565c0,#2196f3)"
              : "rgba(33,150,243,0.15)",
            border:`2px solid ${playing?"#2196f3":"rgba(33,150,243,0.4)"}`,
            color:"white", fontSize:"22px",
            display:"flex", alignItems:"center", justifyContent:"center",
            boxShadow: playing ? "0 0 24px rgba(33,150,243,0.6)" : "0 0 10px rgba(0,0,0,0.5)",
          }}>
          {playing ? "⏸" : "▶"}
        </motion.button>
      </div>

      {playing && (
        <div style={{ display:"flex", gap:"3px", justifyContent:"center", marginTop:"8px" }}>
          {[1,2,3,4,3,2,1].map((h,i)=>(
            <motion.div key={i}
              animate={{ height:[`${h*4}px`,`${h*10}px`,`${h*4}px`] }}
              transition={{ duration:0.6, repeat:Infinity, delay:i*0.1, ease:"easeInOut" }}
              style={{ width:"3px", background:"#2196f3", borderRadius:"2px", minHeight:"4px" }}/>
          ))}
        </div>
      )}
    </div>
  );
}
