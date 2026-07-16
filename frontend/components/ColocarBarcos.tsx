"use client";
import { useState } from "react";
import { motion } from "framer-motion";

interface Props {
  gameId: string;
  onListo: (ships: any[], board: any[][]) => void;
  onVolver: () => void;
  modoLAN?: boolean;
}

const SHIPS_INFO = [
  { name: "Portaaviones", size: 5, icon: "✈", color: "#1565c0" },
  { name: "Acorazado",    size: 4, icon: "⚓", color: "#6a1b9a" },
  { name: "Destructor",   size: 3, icon: "🚢", color: "#006064" },
  { name: "Submarino",    size: 3, icon: "🤿", color: "#1b5e20" },
  { name: "Patrullero",   size: 2, icon: "⛵", color: "#e65100" },
];
const COLS = ["A","B","C","D","E","F","G","H","I","J"];
const CELL = 40;

function crearTableroVacio() {
  return Array.from({length:10}, () => Array(10).fill(null));
}

export default function ColocarBarcos({ gameId, onListo, onVolver, modoLAN }: Props) {
  const [board,        setBoard]        = useState<any[][]>(crearTableroVacio());
  const [ships,        setShips]        = useState<any[]>([]);
  const [seleccionado, setSeleccionado] = useState<string|null>(SHIPS_INFO[0].name);
  const [horizontal,   setHorizontal]   = useState(true);
  const [hover,        setHover]        = useState<[number,number]|null>(null);

  const shipColocado   = (name:string) => ships.some(s => s.name === name);
  const shipsRestantes = SHIPS_INFO.filter(s => !shipColocado(s.name));
  const infoSel        = SHIPS_INFO.find(s => s.name === seleccionado);

  const getCeldas = (r:number, c:number, size:number, horiz:boolean) => {
    const celdas = [];
    for(let i=0; i<size; i++) {
      const nr = horiz ? r : r+i;
      const nc = horiz ? c+i : c;
      if(nr>=10||nc>=10) return null;
      celdas.push([nr,nc]);
    }
    return celdas;
  };

  const puedeColocar = (celdas:[number,number][]) => {
    for(const [r,c] of celdas) {
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) {
        const nr=r+dr, nc=c+dc;
        if(nr>=0&&nr<10&&nc>=0&&nc<10&&board[nr][nc]!==null) return false;
      }
    }
    return true;
  };

  const colocar = (r:number, c:number) => {
    if(!seleccionado||shipColocado(seleccionado)) return;
    const info = SHIPS_INFO.find(s=>s.name===seleccionado);
    if(!info) return;
    const celdas = getCeldas(r, c, info.size, horizontal);
    if(!celdas||!puedeColocar(celdas as [number,number][])) return;
    const newBoard = board.map(row=>[...row]);
    for(const [br,bc] of celdas) newBoard[br][bc] = seleccionado;
    setBoard(newBoard);
    setShips(prev=>[...prev,{ name:seleccionado, size:info.size, cells:celdas }]);
    const siguiente = shipsRestantes.find(s=>s.name!==seleccionado);
    setSeleccionado(siguiente?.name||null);
  };

  const limpiar = () => {
    setBoard(crearTableroVacio());
    setShips([]);
    setSeleccionado(SHIPS_INFO[0].name);
  };

  const aleatorio = () => {
    let b = crearTableroVacio();
    const placed: any[] = [];
    for(const ship of SHIPS_INFO) {
      let ok=false, intentos=0;
      while(!ok&&intentos<1000) {
        intentos++;
        const horiz = Math.random()>0.5;
        const r = Math.floor(Math.random()*(horiz?10:10-ship.size+1));
        const c = Math.floor(Math.random()*(horiz?10-ship.size+1:10));
        const celdas:any[] = [];
        for(let i=0;i<ship.size;i++) celdas.push(horiz?[r,c+i]:[r+i,c]);
        let libre=true;
        for(const [br,bc] of celdas) {
          for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) {
            const nr=br+dr,nc=bc+dc;
            if(nr>=0&&nr<10&&nc>=0&&nc<10&&b[nr][nc]!==null){libre=false;break;}
          }
          if(!libre) break;
        }
        if(libre){
          for(const [br,bc] of celdas) b[br][bc]=ship.name;
          placed.push({name:ship.name,size:ship.size,cells:celdas});
          ok=true;
        }
      }
    }
    setBoard(b);
    setShips(placed);
    setSeleccionado(null);
  };

  const handleListo = async () => {
    if(ships.length !== SHIPS_INFO.length) return;
    if(modoLAN) {
      onListo(ships, board);
      return;
    }
    try {
      await fetch("http://localhost:8000/set_player_board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ game_id: gameId, ships, board }),
      });
      onListo(ships, board);
    } catch {
      alert("Error al enviar barcos al servidor");
    }
  };

  const hoverCeldas = hover && seleccionado && infoSel
    ? getCeldas(hover[0], hover[1], infoSel.size, horizontal)
    : null;
  const hoverValido = hoverCeldas ? puedeColocar(hoverCeldas as [number,number][]) : false;

  const getCellStyle = (r:number, c:number) => {
    const enHover = hoverCeldas?.some(([hr,hc])=>hr===r&&hc===c);
    const ocupado = board[r][c]!==null;
    const info    = ocupado ? SHIPS_INFO.find(s=>s.name===board[r][c]) : null;
    if(enHover) return {
      background: hoverValido?"rgba(33,150,243,0.35)":"rgba(244,67,54,0.35)",
      border: `1px solid ${hoverValido?"#2196f3":"#f44336"}`,
    };
    if(ocupado && info) return {
      background: `${info.color}44`,
      border: `1px solid ${info.color}88`,
    };
    return {
      background: "rgba(8,15,30,0.8)",
      border: "1px solid rgba(33,150,243,0.1)",
    };
  };

  return (
    <div style={{
      minHeight:"100vh", background:"linear-gradient(135deg,#070d1a,#0a1628)",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"'Courier New',monospace", padding:"20px",
    }}>
      <div style={{
        background:"rgba(8,15,30,0.95)", border:"1px solid rgba(33,150,243,0.2)",
        borderRadius:"20px", padding:"32px", maxWidth:"860px", width:"100%",
      }}>
        <h1 style={{ textAlign:"center", fontSize:"22px", fontWeight:"900", color:"white",
          letterSpacing:"6px", marginBottom:"6px" }}>COLOCA TUS BARCOS</h1>
        <p style={{ textAlign:"center", color:"#546e7a", fontSize:"12px", marginBottom:"24px", letterSpacing:"1px" }}>
          {modoLAN ? "🌐 Modo LAN — Coloca tu flota" : "Selecciona un barco y haz clic en el tablero para colocarlo"}
        </p>

        <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", gap:"24px" }}>
          <div>
            <div style={{ fontSize:"10px", color:"#2196f3", letterSpacing:"2px", marginBottom:"10px" }}>FLOTA DISPONIBLE</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"6px", marginBottom:"16px" }}>
              {SHIPS_INFO.map(ship=>{
                const colocado = shipColocado(ship.name);
                const activo   = seleccionado===ship.name;
                return (
                  <motion.div key={ship.name}
                    whileHover={!colocado?{x:4}:{}}
                    onClick={()=>!colocado&&setSeleccionado(ship.name)}
                    style={{
                      display:"flex", alignItems:"center", justifyContent:"space-between",
                      padding:"10px 12px", borderRadius:"8px", cursor:colocado?"default":"pointer",
                      border: activo?`1px solid ${ship.color}`:colocado?"1px solid rgba(76,175,80,0.3)":"1px solid rgba(255,255,255,0.05)",
                      background: activo?`${ship.color}22`:colocado?"rgba(76,175,80,0.05)":"rgba(255,255,255,0.02)",
                      opacity: colocado?0.6:1,
                    }}
                  >
                    <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
                      <span style={{ fontSize:"16px" }}>{ship.icon}</span>
                      <div>
                        <div style={{ color:colocado?"#4caf50":activo?ship.color:"white", fontSize:"11px", fontWeight:"700" }}>{ship.name}</div>
                        <div style={{ display:"flex", gap:"2px", marginTop:"2px" }}>
                          {Array.from({length:ship.size}).map((_,i)=>(
                            <div key={i} style={{ width:"8px", height:"8px", borderRadius:"2px", background:colocado?"#4caf50":ship.color, opacity:0.7 }}/>
                          ))}
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize:"13px", fontWeight:"900", color:colocado?"#4caf50":"#546e7a" }}>
                      {colocado?"✓":ship.size}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
              onClick={()=>setHorizontal(h=>!h)}
              style={{ width:"100%", padding:"10px", marginBottom:"8px", borderRadius:"8px", cursor:"pointer",
                background:"rgba(33,150,243,0.1)", border:"1px solid rgba(33,150,243,0.3)",
                color:"#90caf9", fontSize:"11px", fontWeight:"700", letterSpacing:"1px" }}>
              {horizontal?"→ HORIZONTAL":"↓ VERTICAL"}
            </motion.button>
            <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
              onClick={aleatorio}
              style={{ width:"100%", padding:"10px", marginBottom:"8px", borderRadius:"8px", cursor:"pointer",
                background:"rgba(156,39,176,0.15)", border:"1px solid rgba(156,39,176,0.4)",
                color:"#ce93d8", fontSize:"11px", fontWeight:"700", letterSpacing:"1px" }}>
              🎲 ALEATORIO
            </motion.button>
            <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
              onClick={limpiar}
              style={{ width:"100%", padding:"10px", borderRadius:"8px", cursor:"pointer",
                background:"rgba(244,67,54,0.1)", border:"1px solid rgba(244,67,54,0.3)",
                color:"#ef5350", fontSize:"11px", fontWeight:"700", letterSpacing:"1px" }}>
              🗑 LIMPIAR
            </motion.button>
          </div>

          <div>
            <div style={{ fontSize:"10px", color:"#2196f3", letterSpacing:"2px", marginBottom:"10px" }}>MI TABLERO</div>
            <div style={{ display:"grid", gridTemplateColumns:`20px repeat(10,${CELL}px)`, gap:"2px", marginBottom:"2px" }}>
              <div/>
              {COLS.map(c=><div key={c} style={{ textAlign:"center", fontSize:"10px", color:"#2196f3", fontWeight:"700" }}>{c}</div>)}
            </div>
            {Array.from({length:10}).map((_,r)=>(
              <div key={r} style={{ display:"grid", gridTemplateColumns:`20px repeat(10,${CELL}px)`, gap:"2px", marginBottom:"2px" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", fontSize:"10px", color:"#2196f3", fontWeight:"700" }}>{r+1}</div>
                {Array.from({length:10}).map((_,c)=>{
                  const cs = getCellStyle(r,c);
                  return (
                    <motion.div key={c}
                      whileHover={{ scale:1.05 }}
                      onClick={()=>colocar(r,c)}
                      onMouseEnter={()=>setHover([r,c])}
                      onMouseLeave={()=>setHover(null)}
                      style={{ width:`${CELL}px`, height:`${CELL}px`, borderRadius:"3px",
                        cursor:seleccionado&&!shipColocado(seleccionado)?"crosshair":"default",
                        display:"flex", alignItems:"center", justifyContent:"center",
                        fontSize:"10px", color:"#546e7a", transition:"all 0.1s", ...cs }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:"24px" }}>
          <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={onVolver}
            style={{ padding:"12px 24px", borderRadius:"8px", cursor:"pointer",
              background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)",
              color:"#90caf9", fontSize:"12px", fontWeight:"700", letterSpacing:"1px" }}>
            ← VOLVER
          </motion.button>

          <div style={{ color:"#546e7a", fontSize:"12px" }}>
            <span style={{ color:"white", fontWeight:"700" }}>{ships.length}</span> / {SHIPS_INFO.length} barcos colocados
          </div>

          <motion.button
            whileHover={ships.length===SHIPS_INFO.length?{scale:1.05}:{}}
            whileTap={ships.length===SHIPS_INFO.length?{scale:0.95}:{}}
            onClick={handleListo}
            style={{
              padding:"12px 28px", borderRadius:"8px", cursor:ships.length===SHIPS_INFO.length?"pointer":"not-allowed",
              background: ships.length===SHIPS_INFO.length
                ? "linear-gradient(135deg,#1565c0,#2196f3)"
                : "rgba(255,255,255,0.04)",
              border: ships.length===SHIPS_INFO.length
                ? "1px solid rgba(33,150,243,0.5)"
                : "1px solid rgba(255,255,255,0.05)",
              color: ships.length===SHIPS_INFO.length?"white":"#37474f",
              fontSize:"12px", fontWeight:"800", letterSpacing:"1px",
              boxShadow: ships.length===SHIPS_INFO.length?"0 0 20px rgba(33,150,243,0.3)":"none",
            }}
          >
            ✓ LISTO
          </motion.button>
        </div>
      </div>
    </div>
  );
}










