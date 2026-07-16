import io

path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

old = '''      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px", flexWrap:"wrap", gap:"8px" }}>
        <div style={{ fontSize:"15px", fontWeight:"900", color:"white", letterSpacing:"3px" }}>
          \ud83d\udc65 2 JUGADORES \u2014 SALA {salaId}
        </div>
        <motion.div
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

new = '''      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"10px", flexWrap:"wrap", gap:"8px" }}>
        <div style={{ fontSize:"15px", fontWeight:"900", color:"white", letterSpacing:"3px" }}>
          \ud83d\udc65 2 JUGADORES \u2014 SALA {salaId}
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
    content = content.replace(old, new)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: header y barra de progreso agregados")
else:
    print("FALLO: el texto no coincidio exacto. Revisar a mano.")
