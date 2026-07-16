import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Barco (sin danio) con balanceo continuo + icono un poco mas grande
old1 = (
    '        {ss&&!isHit&&!isSunk&&(()=>{\n'
    '          const { ship, isHorizontal } = ss;\n'
    '          const info = SHIPS_INFO.find(s=>s.name===ship.name);\n'
    '          const size = info?.size||3;\n'
    '          const totalPx = size*CELL+(size-1)*2;\n'
    '          return (\n'
    '            <div style={{ position:"absolute",zIndex:4,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>\n'
    '              <div style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px" }}>\n'
    '                {info?.icon}\n'
    '              </div>\n'
    '            </div>\n'
    '          );\n'
    '        })()}\n'
)
new1 = (
    '        {ss&&!isHit&&!isSunk&&(()=>{\n'
    '          const { ship, isHorizontal } = ss;\n'
    '          const info = SHIPS_INFO.find(s=>s.name===ship.name);\n'
    '          const size = info?.size||3;\n'
    '          const totalPx = size*CELL+(size-1)*2;\n'
    '          const faseFlote = (r+c)%3;\n'
    '          const duracionFlote = 2.2 + faseFlote*0.4;\n'
    '          const retrasoFlote = faseFlote*0.3;\n'
    '          return (\n'
    '            <div style={{ position:"absolute",zIndex:4,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>\n'
    '              <motion.div\n'
    '                animate={{ y:[0,-3,0], rotate:isHorizontal?[0,0,0]:[0,0,0] }}\n'
    '                transition={{ duration:duracionFlote, delay:retrasoFlote, repeat:Infinity, ease:"easeInOut" }}\n'
    '                style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px" }}>\n'
    '                {info?.icon}\n'
    '              </motion.div>\n'
    '            </div>\n'
    '          );\n'
    '        })()}\n'
)
if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1 (barco flotando)")

# 2. Icono en el bloque de hundimiento (un poco mas grande tambien)
old2 = '            <div style={{ position:"absolute",zIndex:3,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>\n              <div style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px" }}>'
new2 = '            <div style={{ position:"absolute",zIndex:3,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>\n              <div style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"16px" }}>'
if old2 in content:
    content = content.replace(old2, new2); cambios += 1
else:
    print("FALLO paso 2 (icono hundimiento)")

# 3. Skull y explosion un poco mas grandes (14px -> 16px)
old3 = 'style={{fontSize:"14px", position:"relative", zIndex:2}}>'
count3 = content.count(old3)
if count3 > 0:
    content = content.replace(old3, 'style={{fontSize:"16px", position:"relative", zIndex:2}}>')
    cambios += 1
else:
    print("FALLO paso 3 (skull/explosion)")

# 4. Splash: agrandar el punto de agua de 5px a 7px
old4 = '<div style={{position:"relative", width:"5px", height:"5px"}}>'
new4 = '<div style={{position:"relative", width:"7px", height:"7px"}}>'
if old4 in content:
    content = content.replace(old4, new4); cambios += 1
else:
    print("FALLO paso 4a (contenedor splash)")

old4b = 'style={{width:"5px",height:"5px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}'
new4b = 'style={{width:"7px",height:"7px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 8px rgba(79,195,247,0.9)"}}'
if old4b in content:
    content = content.replace(old4b, new4b); cambios += 1
else:
    print("FALLO paso 4b (punto de agua)")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/5 cambios aplicados")
