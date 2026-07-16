content = """"use client";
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
  { name:"Portaaviones", size:5, icon:"\u2708", color:"#1565c0" },
  { name:"Acorazado",    size:4, icon:"\u2693", color:"#6a1b9a" },
  { name:"Destructor",   size:3, icon:"\U0001F6A2", color:"#006064" },
  { name:"Submarino",    size:3, icon:"\U0001F93F", color:"#1b5e20" },
  { name:"Patrullero",   size:2, icon:"\u26F5", color:"#e65100" },
];
const CELL = 34;
const WS_BASE = typeof window !== "undefined" ? `ws://${window.location.hostname}:8000` : "ws://localhost:8000";
const TURN_TIMEOUT = 30;

function Celda({ r, c, board, shots, ships, onShoot, disabled, showShips, color }: any) {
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
        onMouseEnter={()=>setHover(true)}
        onMouseLeave={()=>setHover(false)}
        onClick={()=>{ if(!disabled&&!isShot&&onShoot) onShoot(r,c); }}
        style={{ width:`${CELL}px`, height:`${CELL}px`, borderRadius:"3px", background:bg, border, cursor:disabled||isShot?"default":"crosshair", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.1s", position:"relative", overflow:"visible" }}
      >
        {isSunk  && <span style={{fontSize:"13px"}}>\U0001F480</span>}
        {!isSunk&&isHit  && <span style={{fontSize:"13px"}}>\U0001F4A5</span>}
        {isMiss  && <div style={{width:"5px",height:"5px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}/>}
        {ss&&!isHit&&!isSunk&&(()=>{
          const { ship, isHorizontal } = ss;
          const info = SHIPS_INFO.find(s=>s.name===ship.name);
          const size = info?.size||3;
          const totalPx = size*CELL+(size-1)*2;
          return (
            <div style={{ position:"absolute",zIndex:4,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>
              <div style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px" }}>
                {info?.icon}
              </div>
            </div>
          );
        })()}
      </div>
      {hover&&!disabled&&!isShot&&(
        <div style={{ position:"fixed", transform:"translateX(-50%)", background:`${color}ee`, color:"white", fontWeight:"900", fontSize:"11px", letterSpacing:"2px", padding:"4px 8px", borderRadius:"6px", boxShadow:`0 4px 12px ${color}66`, border:`1px solid ${color}`, pointerEvents:"none", zIndex:6000, fontFamily:"'Courier New',monospace", whiteSpace:"nowrap", top:0, left:"50%", marginTop:"-30px" }}>
          \U0001F3AF {COLS[c]}{r+1}
        </div>
      )}
    </div>
  );
}

function Tablero({ board, shots, ships, onShoot, disabled, showShips, color }: any) {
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
            <Celda key={c} r={r} c={c} board={board} shots={shots} ships={ships} onShoot={onShoot} disabled={disabled} showShips={showShips} color={color}/>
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
  const [mensaje,     setMensaje]     = useState("\u23f3 Esperando que ambos coloquen sus barcos...");
  const [modal,       setModal]       = useState<{tipo:"impacto"|"agua"|"hundido"|null;coord:string;esIA:boolean}>({tipo:null,coord:"",esIA:false});
  const [tiempoRestante, setTiempoRestante] = useState(TURN_TIMEOUT);
  const [tiempoPartida, setTiempoPartida] = useState(0);
  const [rivalNombre, setRivalNombre] = useState(nombreRival || (rol==="j1" ? "Jugador 2" : "Jugador 1"));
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
        setMensaje(msg.turno===rol ? "\u00a1Tu turno! Dispara al tablero rival" : "\u23f3 Turno del rival...");
        const nombreDelRival = rol === "j1" ? msg.nombre_j2 : msg.nombre_j1;
        if(nombreDelRival) setRivalNombre(nombreDelRival);
      }

      if(msg.tipo === "esperando_rival") {
        setMensaje("\u23f3 Esperando que el rival coloque sus barcos...");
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
          setModal({tipo, coord:coordStr(row,col), esIA:false});
        } else {
          setRivalShots(prev=>[...prev,[row,col]]);
          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setModal({tipo, coord:coordStr(row,col), esIA:true});
        }

        if(st === "ganaste") {
          setStatus(disparador===rol ? "ganaste" : "perdiste");
        } else {
          const nuevoTurno = disparador==="j1" ? "j2" : "j1";
          setTurno(nuevoTurno);
          if(st !== "ganaste") {
            setTimeout(()=>{
              setMensaje(nuevoTurno===rol ? "\u00a1Tu turno! Dispara al tablero rival" : "\u23f3 Turno del rival...");
            }, 100);
          }
        }
      }

      if(msg.tipo === "tiempo_agotado") {
        setTurno(msg.turno);
        setMensaje(msg.turno===rol ? "\u23f0 \u00a1Se acabo el tiempo! Ahora es tu turno" : "\u23f0 Se acabo tu tiempo, turno del rival");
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
        setMotivoVictoria("\U0001F4A5 Perdiste: te desconectaste de la partida");
        setStatus("perdiste");
      } else if (!e.wasClean) {
        setMensaje("\u274c Se perdio la conexion con el servidor");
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
      setMotivoVictoria(`\U0001F3C6 Ganaste: ${nombreQueSalio} se desconecto de la partida`);
      setStatus("ganaste");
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
          \U0001F465 2 JUGADORES - SALA {salaId}
        </div>
        <div style={{ background:"rgba(33,150,243,0.08)", border:"1px solid rgba(33,150,243,0.25)", borderRadius:"8px", padding:"6px 14px", color:"#90caf9", fontSize:"12px", fontWeight:"700" }}>
          \u23f3 PARTIDA: {formatTime(tiempoPartida)}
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
        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onVolver}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \U0001F6AA ABANDONAR
        </motion.button>
      </div>

      {status==="playing" && modal.tipo===null && (
        <div style={{ display:"flex", alignItems:"center", gap:"12px", background:"rgba(8,15,30,0.85)", border:"1px solid rgba(33,150,243,0.15)", borderRadius:"10px", padding:"10px 16px", marginBottom:"10px" }}>
          <span style={{ fontSize:"11px", color:"#90caf9", fontWeight:"700", letterSpacing:"2px", whiteSpace:"nowrap" }}>\u23f1 TIEMPO</span>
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
          <div style={{ fontSize:"11px", color:"#90caf9", fontWeight:"700", letterSpacing:"2px", marginBottom:"10px" }}>\U0001F6E1 MI TABLERO</div>
          <Tablero board={playerBoard} shots={rivalShots} ships={playerShips} showShips disabled color={COLOR}/>
        </div>
        <div style={{ background:"rgba(8,15,30,0.85)", border:"1px solid rgba(244,67,54,0.15)", borderRadius:"12px", padding:"14px" }}>
          <div style={{ fontSize:"11px", color:"#f44336", fontWeight:"700", letterSpacing:"2px", marginBottom:"10px" }}>
            \U0001F3AF TABLERO DE {rivalNombre.toUpperCase()} - <span style={{color:"#546e7a",fontSize:"10px"}}>{esMiTurno?"Haz click para disparar":"Esperando tu turno..."}</span>
          </div>
          <Tablero board={rivalBoard} shots={misShots} ships={rivalShips} disabled={!esMiTurno||modal.tipo!==null} onShoot={disparo} color={COLOR}/>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px" }}>
        {[
          { title:"\U0001F6A2 MI FLOTA", hundido:barcoHundidoMio, color:"#90caf9" },
          { title:`\U0001F480 FLOTA DE ${rivalNombre.toUpperCase()}`, hundido:barcoHundidoRival, color:"#f44336" },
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
                      {hundido&&<span style={{fontSize:"10px",color:"#f44336",marginLeft:"4px"}}>\U0001F4A5</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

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
                {modal.tipo==="agua"?"\U0001F4A7":modal.tipo==="hundido"?"\U0001F480":"\U0001F4A5"}
              </div>
              <div style={{fontSize:"24px",fontWeight:"900",color:modal.tipo==="agua"?"#2196f3":modal.tipo==="hundido"?"#ff6b35":"#f44336",letterSpacing:"3px",marginBottom:"6px"}}>
                {modal.tipo==="agua"?"\u00a1AGUA!":modal.tipo==="hundido"?"\u00a1HUNDIDO!":"\u00a1IMPACTO!"}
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
                \u23f3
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
              <div style={{fontSize:"52px",marginBottom:"10px"}}>\U0001F6AA</div>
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
"""

import io
with io.open("frontend/components/JuegoLAN.tsx", "w", encoding="utf-8-sig") as f:
    f.write(content)
print("OK: JuegoLAN.tsx reescrito")
