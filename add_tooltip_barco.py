import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Ampliar props de Celda
old1 = 'function Celda({ r, c, board, shots, ships, onShoot, disabled, showShips, color }: any) {'
new1 = 'function Celda({ r, c, board, shots, ships, onShoot, disabled, showShips, color, onShipInfo, onShipInfoLeave }: any) {'
if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1 (props Celda)")

# 2. Handlers del div principal de la celda
old2 = (
    '      <div\n'
    '        onMouseEnter={()=>setHover(true)}\n'
    '        onMouseLeave={()=>setHover(false)}\n'
    '        onClick={()=>{ if(!disabled&&!isShot&&onShoot) onShoot(r,c); }}\n'
)
new2 = (
    '      <div\n'
    '        onMouseEnter={(e:any)=>{ setHover(true); if(showShips && val && onShipInfo) onShipInfo(val, e); }}\n'
    '        onMouseLeave={()=>{ setHover(false); if(showShips && val && onShipInfoLeave) onShipInfoLeave(); }}\n'
    '        onClick={(e:any)=>{ if(!disabled&&!isShot&&onShoot) onShoot(r,c); if(showShips && val && onShipInfo) onShipInfo(val, e); }}\n'
)
if old2 in content:
    content = content.replace(old2, new2); cambios += 1
else:
    print("FALLO paso 2 (handlers celda)")

# 3. Ampliar props de Tablero y forwardearlos a Celda
old3 = 'function Tablero({ board, shots, ships, onShoot, disabled, showShips, color }: any) {'
new3 = 'function Tablero({ board, shots, ships, onShoot, disabled, showShips, color, onShipInfo, onShipInfoLeave }: any) {'
if old3 in content:
    content = content.replace(old3, new3); cambios += 1
else:
    print("FALLO paso 3 (props Tablero)")

old4 = '<Celda key={c} r={r} c={c} board={board} shots={shots} ships={ships} onShoot={onShoot} disabled={disabled} showShips={showShips} color={color}/>'
new4 = '<Celda key={c} r={r} c={c} board={board} shots={shots} ships={ships} onShoot={onShoot} disabled={disabled} showShips={showShips} color={color} onShipInfo={onShipInfo} onShipInfoLeave={onShipInfoLeave}/>'
if old4 in content:
    content = content.replace(old4, new4); cambios += 1
else:
    print("FALLO paso 4 (forward props Celda)")

# 5. Agregar estado tooltipBarco despues de rivalNombre
old5 = 'const [rivalNombre, setRivalNombre] = useState(nombreRival || (rol==="j1" ? "Jugador 2" : "Jugador 1"));'
new5 = old5 + '\n  const [tooltipBarco, setTooltipBarco] = useState<any>(null);'
if old5 in content:
    content = content.replace(old5, new5); cambios += 1
else:
    print("FALLO paso 5 (estado tooltip)")

# 6. Agregar funciones mostrarInfoBarco / ocultarInfoBarco justo antes de abandonarPartida
old6 = '  const abandonarPartida = () => {'
new6 = '''  const mostrarInfoBarco = (shipName:string, evt:any) => {
    const ship = playerShips.find((s:any)=>s.name===shipName);
    if(!ship) return;
    const impactos = ship.cells.filter((cell:number[])=>rivalShots.some((s:number[])=>s[0]===cell[0]&&s[1]===cell[1])).length;
    const hundido = impactos >= ship.cells.length;
    const rect = evt.target.getBoundingClientRect();
    setTooltipBarco({ name: shipName, size: ship.cells.length, impactos, hundido, x: rect.left + rect.width/2, y: rect.top });
  };

  const ocultarInfoBarco = () => setTooltipBarco(null);

  const abandonarPartida = () => {'''
if old6 in content:
    content = content.replace(old6, new6); cambios += 1
else:
    print("FALLO paso 6 (funciones tooltip)")

# 7. Pasar los props al Tablero de MI TABLERO
old7 = '<Tablero board={playerBoard} shots={rivalShots} ships={playerShips} showShips disabled color={COLOR}/>'
new7 = '<Tablero board={playerBoard} shots={rivalShots} ships={playerShips} showShips disabled color={COLOR} onShipInfo={mostrarInfoBarco} onShipInfoLeave={ocultarInfoBarco}/>'
if old7 in content:
    content = content.replace(old7, new7); cambios += 1
else:
    print("FALLO paso 7 (props MI TABLERO)")

# 8. Agregar el render de la ventana flotante, justo antes del MODAL RESULTADO
old8 = '      <AnimatePresence>\n        {modal.tipo && ('
new8 = '''      <AnimatePresence>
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
        {modal.tipo && ('''
if old8 in content:
    content = content.replace(old8, new8); cambios += 1
else:
    print("FALLO paso 8 (render tooltip)")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/8 cambios aplicados")
