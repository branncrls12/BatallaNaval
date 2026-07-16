content = """"use client";
import { useState, useEffect, useRef } from "react";
import MenuPrincipal from "@/components/MenuPrincipal";
import ColocarBarcos from "@/components/ColocarBarcos";
import JuegoScreen from "@/components/JuegoScreen";
import Ranking from "@/components/Ranking";
import SalaEspera from "@/components/SalaEspera";
import JuegoLAN from "@/components/JuegoLAN";
import { ThemeProvider } from "@/components/ThemeContext";
import { motion } from "framer-motion";

function MusicaBtn({ mostrarBoton }: { mostrarBoton: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [volumen, setVolumen] = useState(0.3);
  const [mostrar, setMostrar] = useState(false);
  const audioRef = useRef<HTMLAudioElement|null>(null);

  useEffect(()=>{
    const a = new Audio("/musica.mp3");
    a.loop = true; a.volume = 0.3;
    audioRef.current = a;
    return ()=>{ a.pause(); };
  },[]);

  useEffect(()=>{ if(audioRef.current) audioRef.current.volume = volumen; },[volumen]);

  const toggle = () => {
    if(!audioRef.current) return;
    if(playing){ audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play().catch(()=>{}); setPlaying(true); }
  };

  if(!mostrarBoton) return null;

  return (
    <div style={{ position:"fixed", top:"100px", left:"16px", zIndex:99999, display:"flex", alignItems:"center", gap:"8px", fontFamily:"'Courier New',monospace" }}>
      {mostrar && (
        <motion.div initial={{opacity:0,x:10}} animate={{opacity:1,x:0}}
          style={{ background:"#0a0e1a", border:"1px solid rgba(33,150,243,0.4)", borderRadius:"10px", padding:"10px 14px", display:"flex", alignItems:"center", gap:"10px", boxShadow:"0 4px 20px rgba(0,0,0,0.6)" }}>
          <span style={{color:"#546e7a",fontSize:"10px",letterSpacing:"1px"}}>VOL</span>
          <input type="range" min={0} max={1} step={0.05} value={volumen}
            onChange={e=>setVolumen(Number(e.target.value))}
            style={{width:"80px", accentColor:"#2196f3", cursor:"pointer"}}/>
          <span style={{color:"white",fontSize:"10px",fontWeight:"700"}}>{Math.round(volumen*100)}%</span>
        </motion.div>
      )}
      <motion.button whileHover={{scale:1.08}} whileTap={{scale:0.95}}
        onClick={()=>setMostrar(v=>!v)}
        style={{ padding:"10px 12px", borderRadius:"8px", cursor:"pointer", background:"rgba(33,150,243,0.1)", border:"1px solid rgba(33,150,243,0.3)", color:"#90caf9", fontSize:"14px", display:"flex", alignItems:"center", gap:"6px" }}>
        \U0001F39A
      </motion.button>
      <motion.button whileHover={{scale:1.08}} whileTap={{scale:0.95}}
        onClick={toggle}
        style={{ padding:"10px 16px", borderRadius:"8px", cursor:"pointer",
          background: playing ? "linear-gradient(135deg,#1565c0,#2196f3)" : "rgba(33,150,243,0.1)",
          border:`1px solid ${playing?"#2196f3":"rgba(33,150,243,0.3)"}`,
          color:"white", fontSize:"13px", fontWeight:"900", letterSpacing:"1px",
          display:"flex", alignItems:"center", gap:"6px",
          boxShadow: playing ? "0 0 16px rgba(33,150,243,0.5)" : "none" }}>
        {playing ? "\u23f8 PAUSAR" : "\u25b6 MUSICA"}
      </motion.button>
    </div>
  );
}

export default function Home() {
  const [pantalla, setPantalla] = useState<"menu"|"colocar"|"juego"|"ranking"|"sala"|"colocarLAN"|"juegoLAN">("menu");
  const [gameId,      setGameId]      = useState("");
  const [playerBoard, setPlayerBoard] = useState<any[][]>([]);
  const [playerShips, setPlayerShips] = useState<any[]>([]);
  const [tiempoPartida, setTiempoPartida] = useState(8);
  const [salaId,      setSalaId]      = useState("");
  const [jugadorId,   setJugadorId]   = useState("");
  const [rolLAN,      setRolLAN]      = useState("");
  const [miNombre,    setMiNombre]    = useState("");
  const [nombreRival, setNombreRival] = useState("");

  const irAColocar = async (tiempo: number) => {
    try {
      const res  = await fetch("http://192.168.0.24:8000/new_game");
      const data = await res.json();
      setGameId(data.game_id);
      setTiempoPartida(tiempo);
      setPantalla("colocar");
    } catch {
      alert("Error: asegurate que el backend este corriendo en puerto 8000");
    }
  };

  const handleListo = async (ships: any[], board: any[][]) => {
    try {
      await fetch("http://192.168.0.24:8000/set_player_board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game_id: gameId, ships, board }),
      });
      setPlayerBoard(board);
      setPlayerShips(ships);
      setPantalla("juego");
    } catch {
      alert("Error al enviar barcos al servidor");
    }
  };

  const handleSalaLista = (sid: string, jid: string, rol: string, mn: string, nr: string) => {
    setSalaId(sid);
    setJugadorId(jid);
    setRolLAN(rol);
    setMiNombre(mn);
    setNombreRival(nr);
    setPantalla("colocarLAN");
  };

  const handleListoLAN = (_ships: any[], _board: any[][]) => {
    setPlayerBoard(_board);
    setPlayerShips(_ships);
    setPantalla("juegoLAN");
  };

  return (
    <ThemeProvider>
      <main style={{ minHeight: "100vh" }}>
        <MusicaBtn mostrarBoton={pantalla === "menu"} />
        {pantalla === "menu" && (
          <MenuPrincipal
            onJugar={irAColocar}
            onRanking={() => setPantalla("ranking")}
            onDosJugadores={() => setPantalla("sala")}
          />
        )}
        {pantalla === "colocar" && (
          <ColocarBarcos
            gameId={gameId}
            onListo={handleListo}
            onVolver={() => setPantalla("menu")}
          />
        )}
        {pantalla === "juego" && (
          <JuegoScreen
            gameId={gameId}
            playerBoard={playerBoard}
            playerShips={playerShips}
            tiempoPartida={tiempoPartida}
            onVolver={() => setPantalla("menu")}
          />
        )}
        {pantalla === "ranking" && (
          <Ranking onVolver={() => setPantalla("menu")} />
        )}
        {pantalla === "sala" && (
          <SalaEspera
            onSalaLista={handleSalaLista}
            onVolver={() => setPantalla("menu")}
          />
        )}
        {pantalla === "colocarLAN" && (
          <ColocarBarcos
            gameId={salaId}
            onListo={handleListoLAN}
            onVolver={() => setPantalla("sala")}
            modoLAN={true}
          />
        )}
        {pantalla === "juegoLAN" && (
          <JuegoLAN
            salaId={salaId}
            jugadorId={jugadorId}
            rol={rolLAN}
            playerBoard={playerBoard}
            playerShips={playerShips}
            miNombre={miNombre}
            nombreRival={nombreRival}
            onVolver={() => setPantalla("menu")}
          />
        )}
      </main>
    </ThemeProvider>
  );
}
"""

import io
with io.open("frontend/app/page.tsx", "w", encoding="utf-8-sig") as f:
    f.write(content)
print("OK: page.tsx reescrito")
