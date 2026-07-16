import io

path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Agregar estado para el tiempo total de partida
old = '''  const [tiempoRestante, setTiempoRestante] = useState(TURN_TIMEOUT);
  const wsRef = useRef<WebSocket|null>(null);'''
new = '''  const [tiempoRestante, setTiempoRestante] = useState(TURN_TIMEOUT);
  const [tiempoPartida, setTiempoPartida] = useState(0);
  const wsRef = useRef<WebSocket|null>(null);'''
if old in content:
    content = content.replace(old, new); cambios += 1
else:
    print("FALLO paso 1")

# 2. Agregar funcion para formatear mm:ss
old = '''  const coordStr  = (r:number,c:number) => `${COLS[c]}${r+1}`;'''
new = '''  const coordStr  = (r:number,c:number) => `${COLS[c]}${r+1}`;
  const formatTime = (segundos:number) => {
    const m = Math.floor(segundos/60).toString().padStart(2,"0");
    const s = Math.floor(segundos%60).toString().padStart(2,"0");
    return `${m}:${s}`;
  };'''
if old in content:
    content = content.replace(old, new); cambios += 1
else:
    print("FALLO paso 2")

# 3. Agregar el useEffect que cuenta el tiempo total de partida
old = '''  useEffect(() => {
    if(status !== "playing" || modal.tipo !== null) return;
    setTiempoRestante(TURN_TIMEOUT);
    const interval = setInterval(() => {
      setTiempoRestante(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [turno, status, modal.tipo]);'''
new = '''  useEffect(() => {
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
  }, [status]);'''
if old in content:
    content = content.replace(old, new); cambios += 1
else:
    print("FALLO paso 3")

# 4. Reemplazar el header: quitar el contador en texto y agregar
#    el badge de PARTIDA + la barra de progreso debajo
old = '''        <motion.div
          animate={esMiTurno?{scale:[1,1.04,1]}:{}}
          transition={{duration:0.8,repeat:esMiTurno?Infinity:0}}
          style={{ background:esMiTurno?"rgba(76,175,80,0.15)":"rgba(33,150,243,0.1)", border:`1px solid ${esMiTurno?"rgba(76,175,80,0.5)":"rgba(33,150,243,0.3)"}`, borderRadius:"8px", padding:"6px 16px", color:esMiTurno?"#4caf50":"#90caf9", fontSize:"12px", fontWeight:"700", display:"flex", alignItems:"center", gap:"10px" }}>
          <span>{mensaje}</span>
          {status==="playing" && modal.tipo===null && (
            <span style={{ color: tiempoRestante<=10 ? "#f44336" : "inherit", fontWeight:"900" }}>
              \u23f1 {tiempoRestante}s
            </span>
          )}
        </motion.div>
        <div style={{ color:"#546e7a", fontSize:"11px" }}>
          T\u00fa eres: <span style={{color:"#2196f3",fontWeight:"900"}}>{rol==="j1"?"JUGADOR 1":"JUGADOR 2"}</span>
        </div>
        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onVolver}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \ud83d\udeaa ABANDONAR
        </motion.button>
      </div>'''
new = '''        <div style={{ background:"rgba(33,150,243,0.08)", border:"1px solid rgba(33,150,243,0.25)", borderRadius:"8px", padding:"6px 14px", color:"#90caf9", fontSize:"12px", fontWeight:"700" }}>
          \u23f3 PARTIDA: {formatTime(tiempoPartida)}
        </div>
        <motion.div
          animate={esMiTurno?{scale:[1,1.04,1]}:{}}
          transition={{duration:0.8,repeat:esMiTurno?Infinity:0}}
          style={{ background:esMiTurno?"rgba(76,175,80,0.15)":"rgba(33,150,243,0.1)", border:`1px solid ${esMiTurno?"rgba(76,175,80,0.5)":"rgba(33,150,243,0.3)"}`, borderRadius:"8px", padding:"6px 16px", color:esMiTurno?"#4caf50":"#90caf9", fontSize:"12px", fontWeight:"700" }}>
          {mensaje}
        </motion.div>
        <div style={{ color:"#546e7a", fontSize:"11px" }}>
          T\u00fa eres: <span style={{color:"#2196f3",fontWeight:"900"}}>{rol==="j1"?"JUGADOR 1":"JUGADOR 2"}</span>
        </div>
        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onVolver}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \ud83d\udeaa ABANDONAR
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
      )}'''
if old in content:
    content = content.replace(old, new); cambios += 1
else:
    print("FALLO paso 4")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/4 cambios aplicados")
