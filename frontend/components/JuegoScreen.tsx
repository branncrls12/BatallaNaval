"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Timer from "@/components/Timer";
import ModalResultado from "@/components/ModalResultado";
import PantallaVictoria from "@/components/PantallaVictoria";
import PantallaDerrotaTiempo from "@/components/PantallaDerrotaTiempo";
import { useTheme } from "@/components/ThemeContext";

interface Props {
  gameId: string;
  playerBoard: any[][];
  playerShips: any[];
  tiempoPartida: number;
  onVolver: () => void;
}

const COLS = ["A","B","C","D","E","F","G","H","I","J"];
const SHIPS_INFO = [
  { name: "Portaaviones", size: 5, icon: "✈", color: "#1565c0", desc: "El barco más grande de la flota. Ocupa 5 casillas y es el objetivo más valioso." },
  { name: "Acorazado",    size: 4, icon: "⚓", color: "#6a1b9a", desc: "Buque de guerra pesado. Ocupa 4 casillas con gran poder de fuego." },
  { name: "Destructor",   size: 3, icon: "🚢", color: "#006064", desc: "Nave rápida y ágil. Ocupa 3 casillas, difícil de localizar." },
  { name: "Submarino",    size: 3, icon: "🤿", color: "#1b5e20", desc: "Nave sigilosa submarina. Ocupa 3 casillas y es muy difícil de detectar." },
  { name: "Patrullero",   size: 2, icon: "⛵", color: "#e65100", desc: "Embarcación ligera de patrulla. Solo 2 casillas, muy escurridizo." },
];
const CELL = 36;

function InfoBarcoModal({ ship, onClose }: { ship: any; onClose: () => void }) {
  const si = SHIPS_INFO.find(s => s.name === ship.name);
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:5000, backdropFilter:"blur(6px)" }}
    >
      <motion.div
        initial={{ scale:0.6, opacity:0, y:40 }} animate={{ scale:1, opacity:1, y:0 }} exit={{ scale:0.6, opacity:0 }}
        transition={{ type:"spring", damping:14 }}
        onClick={e => e.stopPropagation()}
        style={{
          background:"linear-gradient(135deg,#0a0e1a,#112240)",
          border:`2px solid ${si?.color||"#2196f3"}`,
          borderRadius:"20px", padding:"36px 32px", minWidth:"300px", textAlign:"center",
          boxShadow:`0 0 60px ${si?.color||"#2196f3"}66`,
          fontFamily:"'Courier New',monospace",
        }}
      >
        <motion.div animate={{ scale:[1,1.15,1] }} transition={{ duration:1.5, repeat:Infinity }}
          style={{ fontSize:"72px", lineHeight:1, marginBottom:"14px" }}>
          {si?.icon}
        </motion.div>
        <h2 style={{ fontSize:"24px", fontWeight:"900", color:"white", letterSpacing:"3px", marginBottom:"6px" }}>{ship.name}</h2>
        <div style={{ color:si?.color, fontSize:"11px", letterSpacing:"2px", marginBottom:"18px" }}>TAMAÑO: {si?.size} CELDAS</div>
        <div style={{ display:"flex", gap:"4px", justifyContent:"center", marginBottom:"20px" }}>
          {Array.from({ length: si?.size||0 }).map((_,i) => (
            <div key={i} style={{ width:"30px", height:"18px", borderRadius:"4px", background:`linear-gradient(90deg,${si?.color}cc,${si?.color}88)`, border:`1px solid ${si?.color}`, boxShadow:`0 0 6px ${si?.color}55` }}/>
          ))}
        </div>
        <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"10px", padding:"12px 16px", marginBottom:"24px" }}>
          <div style={{ color:"#90caf9", fontSize:"12px", lineHeight:"1.7" }}>{si?.desc}</div>
        </div>
        <motion.button whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }} onClick={onClose}
          style={{ padding:"11px 32px", borderRadius:"8px", cursor:"pointer", background:`linear-gradient(135deg,${si?.color}aa,${si?.color})`, border:`1px solid ${si?.color}`, color:"white", fontSize:"13px", fontWeight:"800", letterSpacing:"2px" }}>
          CERRAR
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

function TableroJuego({ board, shots, ships, onShoot, disabled, showShips, enemyBoard, onShipClick, color }: {
  board: any[][];shots:number[][];ships?:any[];onShoot?:(r:number,c:number)=>void;
  disabled?:boolean;showShips?:boolean;enemyBoard?:boolean;onShipClick?:(ship:any)=>void;color:string;
}) {
  const [hoverCell, setHoverCell] = useState<{r:number;c:number;x:number;y:number}|null>(null);

  const isShot  = (r:number,c:number) => shots.some(s=>s[0]===r&&s[1]===c);
  const isHit   = (r:number,c:number) => isShot(r,c)&&board[r]?.[c]!==null&&board[r]?.[c]!==undefined;
  const isMiss  = (r:number,c:number) => isShot(r,c)&&(board[r]?.[c]===null||board[r]?.[c]===undefined);
  const isSunk  = (r:number,c:number) => {
    if(!ships||!isHit(r,c)) return false;
    const sn=board[r]?.[c]; if(!sn) return false;
    const ship=ships.find(s=>s.name===sn); if(!ship) return false;
    return ship.cells.every((cell:number[])=>isShot(cell[0],cell[1]));
  };
  const getShipStart = (r:number,c:number) => {
    if(!showShips||!ships) return null;
    const sn=board[r]?.[c]; if(!sn) return null;
    const ship=ships.find(s=>s.name===sn); if(!ship) return null;
    const first=ship.cells[0];
    if(first[0]!==r||first[1]!==c) return null;
    const last=ship.cells[ship.cells.length-1];
    return { ship, isHorizontal: first[0]===last[0] };
  };
  const si = (name:string) => SHIPS_INFO.find(s=>s.name===name);
  const getCellBg = (r:number,c:number) => {
    if(isSunk(r,c))  return {bg:"rgba(244,67,54,0.45)",border:"1px solid #f44336"};
    if(isHit(r,c))   return {bg:"rgba(244,67,54,0.25)",border:"1px solid #f4433688"};
    if(isMiss(r,c))  return {bg:`${color}12`,border:`1px solid ${color}40`};
    if(showShips&&board[r]?.[c]!=null) return {bg:"rgba(10,20,40,0.5)",border:`1px solid ${color}26`};
    return {bg:"rgba(8,15,30,0.75)",border:`1px solid ${color}1A`};
  };

  return (
    <div style={{ userSelect:"none", position:"relative" }}>
      <div style={{ display:"grid", gridTemplateColumns:`18px repeat(10,${CELL}px)`, gap:"2px", marginBottom:"2px" }}>
        <div/>
        {COLS.map(c=><div key={c} style={{ textAlign:"center", fontSize:"10px", color, fontWeight:"700" }}>{c}</div>)}
      </div>
      {Array.from({length:10}).map((_,r)=>(
        <div key={r} style={{ display:"grid", gridTemplateColumns:`18px repeat(10,${CELL}px)`, gap:"2px", marginBottom:"2px" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", fontSize:"10px", color, fontWeight:"700" }}>{r+1}</div>
          {Array.from({length:10}).map((_,c)=>{
            const style=getCellBg(r,c);
            const ss=getShipStart(r,c);
            const sunk=isSunk(r,c),hit=isHit(r,c),miss=isMiss(r,c);
            const shipName=board[r]?.[c];
            const shipHere=showShips&&shipName!=null&&shipName!==undefined;
            return (
              <div key={c} style={{ position:"relative", width:`${CELL}px`, height:`${CELL}px` }}>
                <motion.div
                  whileHover={!disabled&&!isShot(r,c)?{scale:1.08,zIndex:10}:{}}
                  onMouseEnter={(e)=>{
                    if(enemyBoard&&!disabled&&!isShot(r,c)){
                      const rect=(e.target as HTMLElement).getBoundingClientRect();
                      setHoverCell({r,c,x:rect.left+rect.width/2,y:rect.top});
                    }
                  }}
                  onMouseLeave={()=>setHoverCell(null)}
                  onClick={()=>{
                    if(shipHere&&!enemyBoard&&onShipClick){
                      const ship=ships?.find(s=>s.name===shipName);
                      if(ship) onShipClick(ship); return;
                    }
                    if(!disabled&&!isShot(r,c)&&onShoot) onShoot(r,c);
                  }}
                  style={{
                    width:`${CELL}px`,height:`${CELL}px`,borderRadius:"3px",
                    background:style.bg,border:style.border,
                    cursor:shipHere&&!enemyBoard?"pointer":disabled||isShot(r,c)?"default":"crosshair",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    transition:"all 0.12s ease",position:"relative",overflow:"visible",
                  }}
                >
                  {sunk&&<motion.span initial={{scale:0}} animate={{scale:1}} style={{fontSize:"14px"}}>💀</motion.span>}
                  {!sunk&&hit&&<motion.span initial={{scale:0,rotate:-180}} animate={{scale:1,rotate:0}} style={{fontSize:"14px"}}>💥</motion.span>}
                  {miss&&<motion.div initial={{scale:0}} animate={{scale:1}} style={{width:"6px",height:"6px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}/>}
                  {ss&&!hit&&!sunk&&(()=>{
                    const {ship,isHorizontal}=ss;
                    const info=si(ship.name);
                    const size=info?.size||3;
                    const totalPx=size*CELL+(size-1)*2;
                    return (
                      <div style={{ position:"absolute",zIndex:4,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>
                        <div style={{
                          width:"100%",height:"100%",
                          background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,
                          borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,
                          boxShadow:`0 0 12px ${info?.color}66`,
                          display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px",position:"relative",overflow:"hidden",
                        }}>
                          <div style={{ position:"absolute",top:0,left:"10%",right:"10%",height:"40%",background:"linear-gradient(180deg,rgba(255,255,255,0.2),transparent)",borderRadius:"50%" }}/>
                          {info?.icon}
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>
              </div>
            );
          })}
        </div>
      ))}

      {/* TOOLTIP FLOTANTE DE COORDENADA */}
      <AnimatePresence>
        {hoverCell && (
          <motion.div
            initial={{ opacity:0, y:6, scale:0.9 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:6, scale:0.9 }}
            transition={{ duration:0.12 }}
            style={{
              position:"fixed",
              left: hoverCell.x,
              top: hoverCell.y - 38,
              transform:"translateX(-50%)",
              background:`linear-gradient(135deg,${color}ee,${color}cc)`,
              color:"white", fontWeight:"900", fontSize:"13px", letterSpacing:"2px",
              padding:"6px 12px", borderRadius:"8px",
              boxShadow:`0 4px 16px ${color}66`,
              border:`1px solid ${color}`,
              pointerEvents:"none", zIndex:6000,
              fontFamily:"'Courier New',monospace",
              whiteSpace:"nowrap",
            }}
          >
            🎯 {COLS[hoverCell.c]}{hoverCell.r+1}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function JuegoScreen({ gameId, playerBoard, playerShips, tiempoPartida, onVolver }: Props) {
  const { tema } = useTheme();
  const color = tema.primary;
  const colorLight = tema.primaryLight;

  const [playerShots,   setPlayerShots]   = useState<number[][]>([]);
  const [opponentShots, setOpponentShots] = useState<number[][]>([]);
  const [turno,    setTurno]    = useState<"player"|"opponent">("player");
  const [modal,    setModal]    = useState<{tipo:"impacto"|"agua"|"hundido"|null;coord:string;esIA:boolean}>({tipo:null,coord:"",esIA:false});
  const [status,   setStatus]   = useState<"playing"|"player_wins"|"opponent_wins"|"time_out">("playing");
  const [timerKey, setTimerKey] = useState(0);
  const [disparos, setDisparos] = useState(0);
  const [impactos, setImpactos] = useState(0);
  const [tiempoInicio]          = useState(Date.now());
  const [opponentBoard, setOpponentBoard] = useState<any[][]>(Array.from({length:10},()=>Array(10).fill(null)));
  const [opponentShips, setOpponentShips] = useState<any[]>([]);
  const [mensaje,  setMensaje]  = useState("¡Tu turno! Selecciona una coordenada");
  const [shipModal, setShipModal] = useState<any|null>(null);
  const [tiempoRestanteGlobal, setTiempoRestanteGlobal] = useState((tiempoPartida||8)*60);
  const procesando = useRef(false);

  const getTiempo = () => {
    const ms=Date.now()-tiempoInicio,s=Math.floor(ms/1000),m=Math.floor(s/60),seg=s%60;
    return `${String(m).padStart(2,"0")}:${String(seg).padStart(2,"0")}`;
  };
  const coordStr = (r:number,c:number) => `${COLS[c]}${r+1}`;

  useEffect(() => {
    if(status!=="playing") return;
    if(tiempoRestanteGlobal<=0){
      setStatus("time_out");
      return;
    }
    const t = setTimeout(()=>setTiempoRestanteGlobal(prev=>prev-1), 1000);
    return () => clearTimeout(t);
  }, [tiempoRestanteGlobal, status]);

  const formatTiempoGlobal = (segs:number) => {
    const m=Math.floor(segs/60), s=segs%60;
    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  };
  const pctGlobal = tiempoRestanteGlobal/((tiempoPartida||8)*60);
  const colorGlobal = pctGlobal>0.5?"#4caf50":pctGlobal>0.25?"#ff9800":"#f44336";

  const handleShoot = async (r:number,c:number) => {
    if(turno!=="player"||status!=="playing"||procesando.current) return;
    procesando.current=true;
    setTurno("opponent");
    setMensaje("⏳ Procesando disparo...");
    try {
      const res=await fetch("http://localhost:8000/shoot",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({game_id:gameId,row:r,col:c}),
      });
      const data=await res.json();
      if(data.error){setTurno("player");procesando.current=false;return;}
      setOpponentBoard(prev=>{
        const n=prev.map(row=>[...row]);
        n[r][c]=data.hit?(data.ship||"hit"):null;
        return n;
      });
      setPlayerShots(prev=>[...prev,[r,c]]);
      setDisparos(d=>d+1);
      if(data.hit) setImpactos(i=>i+1);
      if(data.sunk){
        setOpponentShips(prev=>{
          if(prev.find(s=>s.name===data.ship)) return prev;
          const info=SHIPS_INFO.find(s=>s.name===data.ship);
          return [...prev,{name:data.ship,cells:[],size:info?.size||0}];
        });
      }
      const tipoModal=data.sunk?"hundido":data.hit?"impacto":"agua";
      setModal({tipo:tipoModal,coord:coordStr(r,c),esIA:false});
      if(data.status==="player_wins"){setStatus("player_wins");procesando.current=false;return;}
      setTimeout(()=>{
        if(data.ai_row!==null&&data.ai_row!==undefined){
          setOpponentShots(prev=>[...prev,[data.ai_row,data.ai_col]]);
          const tipoIA=data.ai_sunk?"hundido":data.ai_hit?"impacto":"agua";
          setTimeout(()=>setModal({tipo:tipoIA,coord:coordStr(data.ai_row,data.ai_col),esIA:true}),400);
        }
        if(data.status==="opponent_wins") setStatus("opponent_wins");
        procesando.current=false;
      },200);
    } catch(e){
      setTurno("player");
      procesando.current=false;
    }
  };

  const cerrarModal = () => {
    setModal({tipo:null,coord:"",esIA:false});
    if(status==="playing"){
      setTurno("player");
      setTimerKey(k=>k+1);
      setMensaje("¡Tu turno! Selecciona una coordenada");
    }
  };

  const handleTiempoAgotado = () => {
    if(turno!=="player"||status!=="playing") return;
    setModal({tipo:"agua",coord:"⏰ TIEMPO",esIA:false});
    setTurno("opponent");
  };

  const barcoHundidoPlayer  = (name:string) => playerShips.find(s=>s.name===name)?.cells.every((cell:number[])=>opponentShots.some(s=>s[0]===cell[0]&&s[1]===cell[1]))??false;
  const barcoHundidoEnemigo = (name:string) => opponentShips.some(s=>s.name===name);

  const cantidadHundidosPlayer  = SHIPS_INFO.filter(s=>barcoHundidoPlayer(s.name)).length;
  const cantidadHundidosEnemigo = SHIPS_INFO.filter(s=>barcoHundidoEnemigo(s.name)).length;
  const fallados = disparos - impactos;

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(135deg,${tema.bg1},${tema.bg2})`, fontFamily:"'Courier New',monospace", padding:"12px" }}>

      {/* HEADER */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px", flexWrap:"wrap", gap:"8px" }}>
        <div style={{ fontSize:"18px", fontWeight:"900", color:"white", letterSpacing:"3px" }}>🎯 BATALLA NAVAL</div>

        <motion.div
          animate={tiempoRestanteGlobal<=30?{ scale:[1,1.06,1] }:{}}
          transition={{ duration:0.6, repeat:tiempoRestanteGlobal<=30?Infinity:0 }}
          style={{ background:`${colorGlobal}18`, border:`1px solid ${colorGlobal}55`, borderRadius:"8px", padding:"6px 16px", color:colorGlobal, fontSize:"13px", fontWeight:"900", letterSpacing:"2px", display:"flex", alignItems:"center", gap:"8px" }}>
          ⏳ PARTIDA: {formatTiempoGlobal(tiempoRestanteGlobal)}
        </motion.div>

        <div style={{ background:`${color}1A`, border:`1px solid ${color}4D`, borderRadius:"8px", padding:"6px 16px", color:"#90caf9", fontSize:"12px", fontWeight:"600" }}>{mensaje}</div>
        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onVolver}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px", letterSpacing:"1px" }}>
          🚪 ABANDONAR
        </motion.button>
      </div>

      {/* TIMER DE TURNO */}
      <div style={{ background:"rgba(8,15,30,0.8)", border:`1px solid ${color}26`, borderRadius:"10px", padding:"10px 16px", marginBottom:"10px" }}>
        <Timer key={timerKey} segundos={30} activo={turno==="player"&&status==="playing"&&modal.tipo===null} onTiempoAgotado={handleTiempoAgotado}/>
      </div>

      {/* TABLEROS */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"10px" }}>
        <div style={{ background:"rgba(8,15,30,0.85)", border:`1px solid ${color}26`, borderRadius:"12px", padding:"14px" }}>
          <div style={{ fontSize:"11px", color:"#90caf9", fontWeight:"700", letterSpacing:"2px", marginBottom:"10px" }}>
            🛡 MI TABLERO — <span style={{ color:"#546e7a", fontSize:"10px" }}>Click en un barco para ver info</span>
          </div>
          <TableroJuego board={playerBoard} shots={opponentShots} ships={playerShips} showShips disabled onShipClick={ship=>setShipModal(ship)} color={color}/>
        </div>
        <div style={{ background:"rgba(8,15,30,0.85)", border:"1px solid rgba(244,67,54,0.15)", borderRadius:"12px", padding:"14px" }}>
          <div style={{ fontSize:"11px", color:"#f44336", fontWeight:"700", letterSpacing:"2px", marginBottom:"10px" }}>
            🎯 TABLERO ENEMIGO — <span style={{ color:"#546e7a", fontSize:"10px" }}>Haz click para disparar</span>
          </div>
          <TableroJuego board={opponentBoard} shots={playerShots} ships={opponentShips} disabled={turno!=="player"||status!=="playing"} onShoot={handleShoot} enemyBoard color={color}/>
        </div>
      </div>

      {/* FLOTAS */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px" }}>
        {[
          { title:"🚢 MI FLOTA", hundido:barcoHundidoPlayer, color:"#90caf9", borderColor:`${color}26` },
          { title:"💀 FLOTA ENEMIGA", hundido:barcoHundidoEnemigo, color:"#f44336", borderColor:"rgba(244,67,54,0.15)" },
        ].map((panel,pi)=>(
          <div key={pi} style={{ background:"rgba(8,15,30,0.85)", border:`1px solid ${panel.borderColor}`, borderRadius:"12px", padding:"12px" }}>
            <div style={{ fontSize:"11px", color:panel.color, fontWeight:"700", letterSpacing:"2px", marginBottom:"8px" }}>{panel.title}</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"5px" }}>
              {SHIPS_INFO.map(ship=>{
                const hundido=panel.hundido(ship.name);
                return (
                  <div key={ship.name} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"5px 10px", background:hundido?"rgba(244,67,54,0.08)":"rgba(255,255,255,0.02)", border:`1px solid ${hundido?"rgba(244,67,54,0.3)":`${color}14`}`, borderRadius:"6px", opacity:hundido?0.7:1 }}>
                    <span style={{ fontSize:"12px", color:hundido?"#ef5350":panel.color }}>{ship.icon} {ship.name}</span>
                    <div style={{ display:"flex", gap:"2px", alignItems:"center" }}>
                      {Array.from({length:ship.size}).map((_,i)=>(
                        <div key={i} style={{ width:"10px", height:"10px", borderRadius:"2px", background:hundido?"#f44336":pi===0?color:"#37474f", opacity:hundido?0.5:0.8 }}/>
                      ))}
                      {hundido&&<span style={{ fontSize:"10px", color:"#f44336", marginLeft:"4px" }}>💥</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* LEYENDA */}
      <div style={{ background:"rgba(8,15,30,0.7)", border:`1px solid ${color}1A`, borderRadius:"8px", padding:"8px 16px", marginTop:"10px", display:"flex", gap:"20px", alignItems:"center", justifyContent:"center", flexWrap:"wrap" }}>
        {[{c:color,icon:"●",label:"Agua"},{c:"#f44336",icon:"💥",label:"Impacto"},{c:"#ff6b35",icon:"💀",label:"Hundido"}].map(item=>(
          <div key={item.label} style={{ display:"flex", alignItems:"center", gap:"6px" }}>
            <span style={{ color:item.c, fontSize:"14px" }}>{item.icon}</span>
            <span style={{ color:"#90caf9", fontSize:"11px" }}>{item.label}</span>
          </div>
        ))}
        <div style={{ color:"#546e7a", fontSize:"11px" }}>Disparos: <span style={{ color:"white", fontWeight:"700" }}>{disparos}</span></div>
        <div style={{ color:"#546e7a", fontSize:"11px" }}>Impactos: <span style={{ color:"#f44336", fontWeight:"700" }}>{impactos}</span></div>
      </div>

      {/* MODAL INFO BARCO */}
      <AnimatePresence>
        {shipModal && <InfoBarcoModal ship={shipModal} onClose={()=>setShipModal(null)}/>}
      </AnimatePresence>

      {/* MODAL RESULTADO */}
      <AnimatePresence>
        {modal.tipo&&<ModalResultado tipo={modal.tipo} coordenada={modal.coord} esIA={modal.esIA} onContinuar={cerrarModal}/>}
      </AnimatePresence>

      {/* PANTALLA VICTORIA */}
      <AnimatePresence>
        {(status==="player_wins"||status==="opponent_wins")&&(
          <PantallaVictoria
            gano={status==="player_wins"}
            stats={{ disparos, impactos, tiempo: getTiempo() }}
            onMenuPrincipal={onVolver}
            onJugarDeNuevo={()=>window.location.reload()}
          />
        )}
      </AnimatePresence>

      {/* PANTALLA DERROTA POR TIEMPO */}
      <AnimatePresence>
        {status==="time_out"&&(
          <PantallaDerrotaTiempo
            stats={{
              disparos,
              impactos,
              fallados,
              barcosHundidosEnemigo: cantidadHundidosEnemigo,
              barcosHundidosPropio: cantidadHundidosPlayer,
              tiempo: getTiempo(),
            }}
            onMenuPrincipal={onVolver}
            onJugarDeNuevo={()=>window.location.reload()}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
