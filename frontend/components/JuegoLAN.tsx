"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PantallaVictoria from "@/components/PantallaVictoria";

interface Props {
  salaId: string;
  jugadorId: string;
  rol: string;
  playerBoard: any[][];
  playerShips: any[];
  miNombre?: string;
  nombreRival?: string;
  onVolver: () => void;
}

const COLS = ["A","B","C","D","E","F","G","H","I","J"];
const SHIPS_INFO = [
  { name:"Portaaviones", size:5, icon:"✈", color:"#1565c0" },
  { name:"Acorazado",    size:4, icon:"⚓", color:"#6a1b9a" },
  { name:"Destructor",   size:3, icon:"🚢", color:"#006064" },
  { name:"Submarino",    size:3, icon:"🤿", color:"#1b5e20" },
  { name:"Patrullero",   size:2, icon:"⛵", color:"#e65100" },
];
const CELL = 34;
const WS_BASE = typeof window !== "undefined" ? `ws://${window.location.hostname}:8000` : "ws://localhost:8000";
const TURN_TIMEOUT = 30;
const PARTICLE_OFFSETS = [
  {x:-14,y:-14},{x:14,y:-14},{x:-18,y:0},{x:18,y:0},{x:-10,y:14},{x:10,y:14}
];

function ShipIcon({ name, isHorizontal, color }: { name:string; isHorizontal:boolean; color:string }) {
  let svg;
  switch(name) {
    case "Portaaviones":
      svg = (
        <svg viewBox="0 0 100 26" width="32" height="11">
          <rect x="4" y="8" width="88" height="10" rx="5" fill={color} opacity="0.95"/>
          <rect x="58" y="1" width="16" height="10" rx="2" fill={color} opacity="1"/>
          <line x1="10" y1="13" x2="86" y2="13" stroke="#0a1628" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="4 3"/>
        </svg>
      );
      break;
    case "Acorazado":
      svg = (
        <svg viewBox="0 0 90 26" width="30" height="11">
          <path d="M6 13 Q10 3 20 3 H70 Q80 3 84 13 Q80 23 70 23 H20 Q10 23 6 13 Z" fill={color} opacity="0.95"/>
          <circle cx="32" cy="13" r="4.2" fill="#0a1628" opacity="0.55"/>
          <circle cx="58" cy="13" r="4.2" fill="#0a1628" opacity="0.55"/>
        </svg>
      );
      break;
    case "Destructor":
      svg = (
        <svg viewBox="0 0 80 24" width="27" height="10">
          <path d="M4 12 L18 4 H66 Q77 4 77 12 Q77 20 66 20 H18 Z" fill={color} opacity="0.95"/>
          <rect x="38" y="2" width="6" height="9" fill={color} opacity="1"/>
        </svg>
      );
      break;
    case "Submarino":
      svg = (
        <svg viewBox="0 0 80 24" width="27" height="10">
          <ellipse cx="40" cy="12" rx="35" ry="8" fill={color} opacity="0.95"/>
          <rect x="33" y="1" width="12" height="10" rx="2" fill={color} opacity="1"/>
          <line x1="39" y1="1" x2="39" y2="-5" stroke={color} strokeWidth="2.2"/>
        </svg>
      );
      break;
    case "Patrullero":
      svg = (
        <svg viewBox="0 0 50 22" width="19" height="9">
          <path d="M4 11 L15 2 H37 Q46 2 46 11 Q46 20 37 20 H15 Z" fill={color} opacity="0.95"/>
          <rect x="22" y="3" width="7" height="7" fill={color} opacity="1"/>
        </svg>
      );
      break;
    default:
      svg = null;
  }
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", transform: isHorizontal ? "none" : "rotate(90deg)" }}>
      {svg}
    </div>
  );
}


function Celda({ r, c, board, shots, ships, onShoot, disabled, showShips, color, onShipInfo, onShipInfoLeave }: any) {
  const [hover, setHover] = useState(false);
  const isShot = shots.some((s:number[])=>s[0]===r&&s[1]===c);
  const val    = board[r]?.[c];
  const isHit  = isShot && val != null;
  const isMiss = isShot && val == null;
  const si     = ships ? SHIPS_INFO.find((s:any)=>s.name===val) : null;
  const isSunk = isHit && ships && (() => {
    const ship = ships.find((s:any)=>s.name===val);
    return ship ? ship.cells.every((cell:number[])=>shots.some((s:number[])=>s[0]===cell[0]&&s[1]===cell[1])) : false;
  })();

  const getShipStart = () => {
    if(!showShips||!ships||!val) return null;
    const ship = ships.find((s:any)=>s.name===val); if(!ship) return null;
    const first = ship.cells[0];
    if(first[0]!==r||first[1]!==c) return null;
    const last = ship.cells[ship.cells.length-1];
    return { ship, isHorizontal: first[0]===last[0] };
  };
  const ss = getShipStart();

  let bg = `rgba(8,15,30,0.75)`;
  let border = `1px solid ${color}1A`;
  if(isSunk)       { bg="rgba(244,67,54,0.45)"; border="1px solid #f44336"; }
  else if(isHit)   { bg="rgba(244,67,54,0.25)"; border="1px solid #f4433688"; }
  else if(isMiss)  { bg=`${color}12`; border=`1px solid ${color}40`; }
  else if(showShips&&val!=null){ bg="rgba(10,20,40,0.5)"; border=`1px solid ${color}26`; }
  else if(hover&&!disabled&&!isShot){ bg=`${color}22`; border=`1px solid ${color}88`; }

  return (
    <div style={{ position:"relative", width:`${CELL}px`, height:`${CELL}px` }}>
      <div
        onMouseEnter={(e:any)=>{ setHover(true); if(showShips && val && onShipInfo) onShipInfo(val, e); }}
        onMouseLeave={()=>{ setHover(false); if(showShips && val && onShipInfoLeave) onShipInfoLeave(); }}
        onClick={(e:any)=>{ if(!disabled&&!isShot&&onShoot) onShoot(r,c); if(showShips && val && onShipInfo) onShipInfo(val, e); }}
        style={{ width:`${CELL}px`, height:`${CELL}px`, borderRadius:"3px", background:bg, border, cursor:disabled||isShot?"default":"crosshair", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.1s", position:"relative", overflow:"visible" }}
      >
        {isSunk  && (
          <>
            <motion.div
              initial={{ scale:0.3, opacity:0.8 }}
              animate={{ scale:2.6, opacity:0 }}
              transition={{ duration:0.8, ease:"easeOut" }}
              style={{position:"absolute", inset:0, borderRadius:"50%", background:"radial-gradient(circle, rgba(244,67,54,0.6), rgba(244,67,54,0))"}}
            />
            {PARTICLE_OFFSETS.map((p,i)=>(
              <motion.span key={i}
                initial={{ x:0, y:0, opacity:1, scale:1 }}
                animate={{ x:p.x*1.4, y:p.y*1.4, opacity:0, scale:0.2 }}
                transition={{ duration:0.7, delay:0.1, ease:"easeOut" }}
                style={{position:"absolute", fontSize:"7px"}}>
                🔥
              </motion.span>
            ))}
            <motion.span
              initial={{ scale:0, rotate:-160, opacity:0 }}
              animate={{ scale:[0,1.3,1], rotate:0, opacity:1 }}
              transition={{ type:"spring", stiffness:220, damping:14 }}
              style={{fontSize:"16px", position:"relative", zIndex:2}}>
              💀
            </motion.span>
          </>
        )}
        {!isSunk&&isHit  && (
          <>
            <motion.div
              initial={{ scale:0.3, opacity:0.7 }}
              animate={{ scale:2.4, opacity:0 }}
              transition={{ duration:0.5, ease:"easeOut" }}
              style={{position:"absolute", inset:0, borderRadius:"50%", background:"radial-gradient(circle, rgba(255,111,0,0.55), rgba(244,67,54,0))"}}
            />
            {PARTICLE_OFFSETS.map((p,i)=>(
              <motion.span key={i}
                initial={{ x:0, y:0, opacity:1, scale:1 }}
                animate={{ x:p.x, y:p.y, opacity:0, scale:0.3 }}
                transition={{ duration:0.5, delay:0.05, ease:"easeOut" }}
                style={{position:"absolute", fontSize:"6px"}}>
                ✦
              </motion.span>
            ))}
            <motion.span
              initial={{ y:-36, opacity:0, scale:0.5, rotate:-15 }}
              animate={{ y:[-36,4,0], opacity:1, scale:[0.5,1.3,1], rotate:0 }}
              transition={{ duration:0.5, times:[0,0.6,1], ease:"easeOut" }}
              style={{fontSize:"16px", position:"relative", zIndex:2}}>
              💥
            </motion.span>
          </>
        )}
        {isMiss  && (
          <div style={{position:"relative", width:"7px", height:"7px"}}>
            <motion.div
              initial={{ scale:0, opacity:0.7 }}
              animate={{ scale:3, opacity:0 }}
              transition={{ duration:0.7, ease:"easeOut" }}
              style={{position:"absolute", inset:0, borderRadius:"50%", border:"1.5px solid #4fc3f7"}}
            />
            <motion.div
              initial={{ scale:0, opacity:0.5 }}
              animate={{ scale:2, opacity:0 }}
              transition={{ duration:0.7, delay:0.15, ease:"easeOut" }}
              style={{position:"absolute", inset:0, borderRadius:"50%", border:"1px solid #4fc3f7"}}
            />
            {[{x:-8,y:-6},{x:8,y:-6},{x:0,y:-9}].map((p,i)=>(
              <motion.div key={i}
                initial={{ x:0, y:0, opacity:1 }}
                animate={{ x:p.x, y:p.y+6, opacity:0 }}
                transition={{ duration:0.5, ease:"easeOut" }}
                style={{position:"absolute", width:"2px", height:"2px", borderRadius:"50%", background:"#4fc3f7"}}
              />
            ))}
            <motion.div
              initial={{ y:-30, opacity:0, scale:0.4 }}
              animate={{ y:0, opacity:1, scale:1 }}
              transition={{ type:"spring", stiffness:240, damping:16 }}
              style={{width:"7px",height:"7px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 8px rgba(79,195,247,0.9)"}}
            />
          </div>
        )}
        {ss&&!isHit&&!isSunk&&(()=>{
          const { ship, isHorizontal } = ss;
          const info = SHIPS_INFO.find(s=>s.name===ship.name);
          const size = info?.size||3;
          const totalPx = size*CELL+(size-1)*2;
          const faseFlote = (r+c)%3;
          const duracionFlote = 2.2 + faseFlote*0.4;
          const retrasoFlote = faseFlote*0.3;
          return (
            <div style={{ position:"absolute",zIndex:4,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>
              <motion.div
                animate={{ y:[0,-3,0], rotate:isHorizontal?[0,0,0]:[0,0,0] }}
                transition={{ duration:duracionFlote, delay:retrasoFlote, repeat:Infinity, ease:"easeInOut" }}
                style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px" }}>
                <ShipIcon name={info?.name||""} isHorizontal={isHorizontal} color="#ffffff" />
              </motion.div>
            </div>
          );
        })()}
        {ss&&isSunk&&(()=>{
          const { ship, isHorizontal } = ss;
          const info = SHIPS_INFO.find(s=>s.name===ship.name);
          const size = info?.size||3;
          const totalPx = size*CELL+(size-1)*2;
          return (
            <motion.div
              initial={{ opacity:1, rotate:0, y:0 }}
              animate={{ opacity:0, rotate: isHorizontal? -12 : 12, y:14 }}
              transition={{ duration:1.4, ease:"easeIn" }}
              style={{ position:"absolute",zIndex:3,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>
              <div style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px" }}>
                <ShipIcon name={info?.name||""} isHorizontal={isHorizontal} color="#ffffff" />
              </div>
            </motion.div>
          );
        })()}
      </div>
      {hover&&!disabled&&!isShot&&(
        <div style={{ position:"fixed", transform:"translateX(-50%)", background:`${color}ee`, color:"white", fontWeight:"900", fontSize:"11px", letterSpacing:"2px", padding:"4px 8px", borderRadius:"6px", boxShadow:`0 4px 12px ${color}66`, border:`1px solid ${color}`, pointerEvents:"none", zIndex:6000, fontFamily:"'Courier New',monospace", whiteSpace:"nowrap", top:0, left:"50%", marginTop:"-30px" }}>
          🎯 {COLS[c]}{r+1}
        </div>
      )}
    </div>
  );
}

function Tablero({ board, shots, ships, onShoot, disabled, showShips, color, onShipInfo, onShipInfoLeave }: any) {
  return (
    <div style={{ userSelect:"none" }}>
      <div style={{ display:"grid", gridTemplateColumns:`18px repeat(10,${CELL}px)`, gap:"2px", marginBottom:"2px" }}>
        <div/>
        {COLS.map(c=><div key={c} style={{ textAlign:"center", fontSize:"10px", color, fontWeight:"700" }}>{c}</div>)}
      </div>
      {Array.from({length:10}).map((_,r)=>(
        <div key={r} style={{ display:"grid", gridTemplateColumns:`18px repeat(10,${CELL}px)`, gap:"2px", marginBottom:"2px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", fontSize:"10px", color, fontWeight:"700" }}>{r+1}</div>
          {Array.from({length:10}).map((_,c)=>(
            <Celda key={c} r={r} c={c} board={board} shots={shots} ships={ships} onShoot={onShoot} disabled={disabled} showShips={showShips} color={color} onShipInfo={onShipInfo} onShipInfoLeave={onShipInfoLeave}/>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function JuegoLAN({ salaId, jugadorId, rol, playerBoard, playerShips, miNombre, nombreRival, onVolver }: Props) {
  const [rivalBoard,  setRivalBoard]  = useState<any[][]>(Array.from({length:10},()=>Array(10).fill(null)));
  const [misShots,    setMisShots]    = useState<number[][]>([]);
  const [rivalShots,  setRivalShots]  = useState<number[][]>([]);
  const [rivalShips,  setRivalShips]  = useState<any[]>([]);
  const [turno,       setTurno]       = useState<string>("j1");
  const [status,      setStatus]      = useState<"esperando"|"playing"|"ganaste"|"perdiste">("esperando");
  const [mensaje,     setMensaje]     = useState("⏳ Esperando que ambos coloquen sus barcos...");
  const [modal,       setModal]       = useState<{tipo:"impacto"|"agua"|"hundido"|null;coord:string;esIA:boolean}>({tipo:null,coord:"",esIA:false});
  const [tiempoRestante, setTiempoRestante] = useState(TURN_TIMEOUT);
  const [tiempoPartida, setTiempoPartida] = useState(0);
  const [rivalNombre, setRivalNombre] = useState(nombreRival || (rol==="j1" ? "Jugador 2" : "Jugador 1"));
  const [tooltipBarco, setTooltipBarco] = useState<any>(null);
  const [avisoDesconexion, setAvisoDesconexion] = useState<{visible:boolean; nombre:string; duranteJuego:boolean}>({visible:false, nombre:"", duranteJuego:false});
  const [motivoVictoria, setMotivoVictoria] = useState<string | null>(null);
  const wsRef = useRef<WebSocket|null>(null);
  const statusRef = useRef(status);
  const COLOR = "#2196f3";
  const esMiTurno = turno === rol && status === "playing";
  const coordStr  = (r:number,c:number) => `${COLS[c]}${r+1}`;
  const nombreMio = miNombre || (rol==="j1" ? "JUGADOR 1" : "JUGADOR 2");
  const formatTime = (segundos:number) => {
    const m = Math.floor(segundos/60).toString().padStart(2,"0");
    const s = Math.floor(segundos%60).toString().padStart(2,"0");
    return `${m}:${s}`;
  };

  useEffect(() => { statusRef.current = status; }, [status]);

  useEffect(()=>{
    const ws = new WebSocket(`${WS_BASE}/ws/${salaId}/${jugadorId}?nombre=${encodeURIComponent(nombreMio)}`);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({
        tipo: "set_board",
        board: playerBoard,
        ships: playerShips,
      }));
    };

    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);

      if(msg.tipo === "inicio") {
        setTurno(msg.turno);
        setStatus("playing");
        setMensaje(msg.turno===rol ? "¡Tu turno! Dispara al tablero rival" : "⏳ Turno del rival...");
        const nombreDelRival = rol === "j1" ? msg.nombre_j2 : msg.nombre_j1;
        if(nombreDelRival) setRivalNombre(nombreDelRival);
      }

      if(msg.tipo === "esperando_rival") {
        setMensaje("⏳ Esperando que el rival coloque sus barcos...");
      }

      if(msg.tipo === "resultado_disparo") {
        const { row, col, hit, sunk, ship, disparador, status: st } = msg;

        if(disparador === rol) {
          setRivalBoard(prev=>{
            const n = prev.map(r=>[...r]);
            n[row][col] = hit ? (ship||"hit") : null;
            return n;
          });
          setMisShots(prev=>[...prev,[row,col]]);
          if(hit && sunk && ship) {
            setRivalShips(prev=>[...prev,{
              name:ship,
              cells: Array.from({length:SHIPS_INFO.find(s=>s.name===ship)?.size||0},(_,i)=>[row,col]),
              size: SHIPS_INFO.find(s=>s.name===ship)?.size||0
            }]);
          }
          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setTimeout(()=>{ setModal({tipo, coord:coordStr(row,col), esIA:false}); }, 900);
        } else {
          setRivalShots(prev=>[...prev,[row,col]]);
          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setTimeout(()=>{ setModal({tipo, coord:coordStr(row,col), esIA:true}); }, 900);
        }

        if(st === "ganaste") {
          setStatus(disparador===rol ? "ganaste" : "perdiste");
        } else {
          const nuevoTurno = disparador==="j1" ? "j2" : "j1";
          setTurno(nuevoTurno);
          if(st !== "ganaste") {
            setTimeout(()=>{
              setMensaje(nuevoTurno===rol ? "¡Tu turno! Dispara al tablero rival" : "⏳ Turno del rival...");
            }, 100);
          }
        }
      }

      if(msg.tipo === "tiempo_agotado") {
        setTurno(msg.turno);
        setMensaje(msg.turno===rol ? "⏰ ¡Se acabo el tiempo! Ahora es tu turno" : "⏰ Se acabo tu tiempo, turno del rival");
      }

      if(msg.tipo === "rival_desconectado") {
        const nombreDesconectado = msg.nombre_rival || rivalNombre;
        setAvisoDesconexion({ visible:true, nombre: nombreDesconectado, duranteJuego: !!msg.durante_juego });
      }
    };

    ws.onerror = () => {
      console.warn("WebSocket error (puede ser temporal)");
    };

    ws.onclose = (e) => {
      if (!e.wasClean && statusRef.current === "playing") {
        setMotivoVictoria("💥 Perdiste: te desconectaste de la partida");
        setStatus("perdiste");
      } else if (!e.wasClean) {
        setMensaje("❌ Se perdio la conexion con el servidor");
      }
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    if(status !== "playing" || modal.tipo !== null) return;
    setTiempoRestante(TURN_TIMEOUT);
    const interval = setInterval(() => {
      setTiempoRestante(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [turno, status, modal.tipo]);

  useEffect(() => {
    if(status !== "playing") return;
    const interval = setInterval(() => {
      setTiempoPartida(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [status]);

  const cerrarModal = () => setModal({tipo:null,coord:"",esIA:false});

  const cerrarAvisoDesconexion = () => {
    const eraDuranteJuego = avisoDesconexion.duranteJuego;
    const nombreQueSalio = avisoDesconexion.nombre;
    setAvisoDesconexion(a=>({...a, visible:false}));
    if(eraDuranteJuego){
      setMotivoVictoria(`🏆 Ganaste: ${nombreQueSalio} se desconecto de la partida`);
      setStatus("ganaste");
    } else {
      onVolver();
    }
  };

  const mostrarInfoBarco = (shipName:string, evt:any) => {
    const ship = playerShips.find((s:any)=>s.name===shipName);
    if(!ship) return;
    const impactos = ship.cells.filter((cell:number[])=>rivalShots.some((s:number[])=>s[0]===cell[0]&&s[1]===cell[1])).length;
    const hundido = impactos >= ship.cells.length;
    const rect = evt.target.getBoundingClientRect();
    setTooltipBarco({ name: shipName, size: ship.cells.length, impactos, hundido, x: rect.left + rect.width/2, y: rect.top });
  };

  const ocultarInfoBarco = () => setTooltipBarco(null);

  const abandonarPartida = () => {
    if(status === "playing"){
      wsRef.current?.close();
      setMotivoVictoria("💥 Perdiste: abandonaste la partida");
      setStatus("perdiste");
    } else {
      onVolver();
    }
  };

  const disparo = (r:number,c:number) => {
    if(!esMiTurno||modal.tipo!==null) return;
    if(wsRef.current?.readyState===WebSocket.OPEN){
      wsRef.current.send(JSON.stringify({ tipo:"disparo", row:r, col:c }));
    }
  };

  const barcoHundidoMio   = (name:string) => playerShips.find(s=>s.name===name)?.cells.every((cell:number[])=>rivalShots.some(s=>s[0]===cell[0]&&s[1]===cell[1]))??false;
  const barcoHundidoRival = (name:string) => rivalShips.some(s=>s.name===name);

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#070d1a,#0a1628)", fontFamily:"'Courier New',monospace", padding:"12px" }}>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px", flexWrap:"wrap", gap:"8px" }}>
        <div style={{ fontSize:"15px", fontWeight:"900", color:"white", letterSpacing:"3px" }}>
          👥 2 JUGADORES - SALA {salaId}
        </div>
        <div style={{ background:"rgba(33,150,243,0.08)", border:"1px solid rgba(33,150,243,0.25)", borderRadius:"8px", padding:"6px 14px", color:"#90caf9", fontSize:"12px", fontWeight:"700" }}>
          ⏳ PARTIDA: {formatTime(tiempoPartida)}
        </div>
        <motion.div
          animate={esMiTurno?{scale:[1,1.04,1]}:{}}
          transition={{duration:0.8,repeat:esMiTurno?Infinity:0}}
          style={{ background:esMiTurno?"rgba(76,175,80,0.15)":"rgba(33,150,243,0.1)", border:`1px solid ${esMiTurno?"rgba(76,175,80,0.5)":"rgba(33,150,243,0.3)"}`, borderRadius:"8px", padding:"6px 16px", color:esMiTurno?"#4caf50":"#90caf9", fontSize:"12px", fontWeight:"700" }}>
          {mensaje}
        </motion.div>
        <div style={{ color:"#546e7a", fontSize:"11px" }}>
          Tu eres: <span style={{color:"#2196f3",fontWeight:"900"}}>{nombreMio}</span>
        </div>
        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={abandonarPartida}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          🚪 ABANDONAR
        </motion.button>
      </div>

      {status==="playing" && modal.tipo===null && (
        <div style={{ display:"flex", alignItems:"center", gap:"12px", background:"rgba(8,15,30,0.85)", border:"1px solid rgba(33,150,243,0.15)", borderRadius:"10px", padding:"10px 16px", marginBottom:"10px" }}>
          <span style={{ fontSize:"11px", color:"#90caf9", fontWeight:"700", letterSpacing:"2px", whiteSpace:"nowrap" }}>⏱ TIEMPO</span>
          <div style={{ flex:1, height:"8px", background:"rgba(255,255,255,0.08)", borderRadius:"4px", overflow:"hidden" }}>
            <motion.div
              animate={{ width:`${(tiempoRestante/TURN_TIMEOUT)*100}%` }}
              transition={{ duration:0.9, ease:"linear" }}
              style={{ height:"100%", background: tiempoRestante<=10 ? "linear-gradient(90deg,#f44336,#ff7043)" : "linear-gradient(90deg,#1565c0,#2196f3)" }}
            />
          </div>
          <span style={{ fontSize:"13px", fontWeight:"900", color: tiempoRestante<=10 ? "#f44336" : "#90caf9", minWidth:"34px", textAlign:"right" }}>
            {tiempoRestante}s
          </span>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"10px" }}>
        <div style={{ background:"rgba(8,15,30,0.85)", border:"1px solid rgba(33,150,243,0.15)", borderRadius:"12px", padding:"14px" }}>
          <div style={{ fontSize:"11px", color:"#90caf9", fontWeight:"700", letterSpacing:"2px", marginBottom:"10px" }}>🛡 MI TABLERO</div>
          <Tablero board={playerBoard} shots={rivalShots} ships={playerShips} showShips disabled color={COLOR} onShipInfo={mostrarInfoBarco} onShipInfoLeave={ocultarInfoBarco}/>
        </div>
        <div style={{ background:"rgba(8,15,30,0.85)", border:"1px solid rgba(244,67,54,0.15)", borderRadius:"12px", padding:"14px" }}>
          <div style={{ fontSize:"11px", color:"#f44336", fontWeight:"700", letterSpacing:"2px", marginBottom:"10px" }}>
            🎯 TABLERO DE {rivalNombre.toUpperCase()} - <span style={{color:"#546e7a",fontSize:"10px"}}>{esMiTurno?"Haz click para disparar":"Esperando tu turno..."}</span>
          </div>
          <Tablero board={rivalBoard} shots={misShots} ships={rivalShips} disabled={!esMiTurno||modal.tipo!==null} onShoot={disparo} color={COLOR}/>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px" }}>
        {[
          { title:"🚢 MI FLOTA", hundido:barcoHundidoMio, color:"#90caf9" },
          { title:`💀 FLOTA DE ${rivalNombre.toUpperCase()}`, hundido:barcoHundidoRival, color:"#f44336" },
        ].map((panel,pi)=>(
          <div key={pi} style={{ background:"rgba(8,15,30,0.85)", border:"1px solid rgba(33,150,243,0.1)", borderRadius:"12px", padding:"12px" }}>
            <div style={{ fontSize:"11px", color:panel.color, fontWeight:"700", letterSpacing:"2px", marginBottom:"8px" }}>{panel.title}</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"4px" }}>
              {SHIPS_INFO.map(ship=>{
                const hundido = panel.hundido(ship.name);
                return (
                  <div key={ship.name} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"5px 10px", background:hundido?"rgba(244,67,54,0.08)":"rgba(255,255,255,0.02)", border:`1px solid ${hundido?"rgba(244,67,54,0.3)":"rgba(33,150,243,0.08)"}`, borderRadius:"6px", opacity:hundido?0.7:1 }}>
                    <span style={{ fontSize:"12px", color:hundido?"#ef5350":panel.color }}>{ship.icon} {ship.name}</span>
                    <div style={{ display:"flex", gap:"2px", alignItems:"center" }}>
                      {Array.from({length:ship.size}).map((_,i)=>(
                        <div key={i} style={{ width:"10px", height:"10px", borderRadius:"2px", background:hundido?"#f44336":"#37474f", opacity:hundido?0.5:0.8 }}/>
                      ))}
                      {hundido&&<span style={{fontSize:"10px",color:"#f44336",marginLeft:"4px"}}>💥</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {tooltipBarco && (
          <motion.div
            initial={{ opacity:0, scale:0.8, y:8 }}
            animate={{ opacity:1, scale:1, y:0 }}
            exit={{ opacity:0, scale:0.8 }}
            transition={{ duration:0.15 }}
            style={{
              position:"fixed",
              left: tooltipBarco.x,
              top: tooltipBarco.y,
              transform:"translate(-50%, -115%)",
              background:"linear-gradient(135deg,#0a0e1a,#112240)",
              border:"1px solid rgba(33,150,243,0.4)",
              borderRadius:"10px",
              padding:"10px 14px",
              zIndex:7000,
              pointerEvents:"none",
              minWidth:"150px",
              boxShadow:"0 6px 20px rgba(0,0,0,0.5)",
              fontFamily:"'Courier New',monospace"
            }}>
            <div style={{ fontSize:"12px", fontWeight:"900", color:"white", marginBottom:"4px" }}>
              {tooltipBarco.name}
            </div>
            <div style={{ fontSize:"10px", color:"#90caf9" }}>
              Tamano: {tooltipBarco.size} celdas
            </div>
            <div style={{ fontSize:"10px", color: tooltipBarco.hundido ? "#f44336" : "#90caf9" }}>
              {tooltipBarco.hundido ? "Hundido" : `Impactos: ${tooltipBarco.impactos}/${tooltipBarco.size}`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modal.tipo && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            onClick={cerrarModal}
            style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:4000,backdropFilter:"blur(3px)",cursor:"pointer" }}>
            <motion.div initial={{scale:0.5,opacity:0,y:30}} animate={{scale:1,opacity:1,y:0}} exit={{scale:0.5,opacity:0}}
              transition={{type:"spring",damping:15}}
              onClick={e=>e.stopPropagation()}
              style={{ background:"linear-gradient(135deg,#0a0e1a,#112240)", border:`2px solid ${modal.tipo==="agua"?"#2196f3":modal.tipo==="hundido"?"#ff6b35":"#f44336"}`, borderRadius:"16px", padding:"32px 28px", textAlign:"center", minWidth:"240px", fontFamily:"'Courier New',monospace" }}>
              <div style={{fontSize:"56px",marginBottom:"10px"}}>
                {modal.tipo==="agua"?"💧":modal.tipo==="hundido"?"💀":"💥"}
              </div>
              <div style={{fontSize:"24px",fontWeight:"900",color:modal.tipo==="agua"?"#2196f3":modal.tipo==="hundido"?"#ff6b35":"#f44336",letterSpacing:"3px",marginBottom:"6px"}}>
                {modal.tipo==="agua"?"¡AGUA!":modal.tipo==="hundido"?"¡HUNDIDO!":"¡IMPACTO!"}
              </div>
              <div style={{color:"#90caf9",fontSize:"12px",marginBottom:"12px"}}>
                {modal.esIA ? `${rivalNombre} disparo en` : "Disparaste en"}: <span style={{color:"white",fontWeight:"900"}}>{modal.coord}</span>
              </div>
              <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={cerrarModal}
                style={{padding:"10px 28px",borderRadius:"8px",cursor:"pointer",background:"linear-gradient(135deg,#1565c0,#2196f3)",border:"1px solid rgba(33,150,243,0.5)",color:"white",fontSize:"13px",fontWeight:"800",letterSpacing:"2px"}}>
                CONTINUAR
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {status === "esperando" && !avisoDesconexion.visible && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:3000,backdropFilter:"blur(3px)" }}>
            <motion.div initial={{scale:0.6,opacity:0}} animate={{scale:1,opacity:1}}
              transition={{type:"spring",damping:15}}
              style={{ background:"linear-gradient(135deg,#0a0e1a,#112240)", border:"2px solid rgba(33,150,243,0.5)", borderRadius:"18px", padding:"36px 30px", textAlign:"center", minWidth:"280px", maxWidth:"90vw", fontFamily:"'Courier New',monospace" }}>
              <motion.div animate={{rotate:360}} transition={{duration:2, repeat:Infinity, ease:"linear"}} style={{fontSize:"48px",marginBottom:"14px"}}>
                ⏳
              </motion.div>
              <div style={{fontSize:"15px",fontWeight:"900",color:"#90caf9",letterSpacing:"1px",marginBottom:"10px"}}>
                La partida no ha comenzado
              </div>
              <div style={{color:"#546e7a",fontSize:"12px",lineHeight:"1.6"}}>
                {mensaje}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {avisoDesconexion.visible && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:5000,backdropFilter:"blur(4px)" }}>
            <motion.div initial={{scale:0.5,opacity:0,y:30}} animate={{scale:1,opacity:1,y:0}} exit={{scale:0.5,opacity:0}}
              transition={{type:"spring",damping:15}}
              style={{ background:"linear-gradient(135deg,#0a0e1a,#112240)", border:"2px solid rgba(244,67,54,0.6)", borderRadius:"18px", padding:"36px 30px", textAlign:"center", minWidth:"280px", maxWidth:"90vw", fontFamily:"'Courier New',monospace" }}>
              <div style={{fontSize:"52px",marginBottom:"10px"}}>🚪</div>
              <div style={{fontSize:"18px",fontWeight:"900",color:"#f44336",letterSpacing:"2px",marginBottom:"10px"}}>
                {avisoDesconexion.nombre} se desconecto
              </div>
              <div style={{color:"#90caf9",fontSize:"12px",marginBottom:"20px"}}>
                {avisoDesconexion.duranteJuego
                  ? "El jugador abandono la partida en curso."
                  : "El jugador salio antes de que comenzara la partida."}
              </div>
              <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={cerrarAvisoDesconexion}
                style={{padding:"10px 28px",borderRadius:"8px",cursor:"pointer",background:"linear-gradient(135deg,#1565c0,#2196f3)",border:"1px solid rgba(33,150,243,0.5)",color:"white",fontSize:"13px",fontWeight:"800",letterSpacing:"2px"}}>
                CONTINUAR
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(status==="ganaste"||status==="perdiste")&&(
          <PantallaVictoria
            gano={status==="ganaste"}
            stats={{ disparos:misShots.length, impactos:misShots.filter(([r,c])=>rivalBoard[r]?.[c]!=null).length, tiempo:formatTime(tiempoPartida) }}
            onMenuPrincipal={onVolver}
            onJugarDeNuevo={()=>window.location.reload()}
            rival={rivalNombre}
            motivo={motivoVictoria || undefined}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
