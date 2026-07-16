import io

path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

skull = chr(0x1F480)      # calavera
boom  = chr(0x1F4A5)      # explosion

old = (
    '        {isSunk  && <span style={{fontSize:"13px"}}>' + skull + '</span>}\n'
    '        {!isSunk&&isHit  && <span style={{fontSize:"13px"}}>' + boom + '</span>}\n'
    '        {isMiss  && <div style={{width:"5px",height:"5px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}/>}\n'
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

new = (
    '        {isSunk  && (\n'
    '          <motion.span\n'
    '            initial={{ scale:0, rotate:-160, opacity:0 }}\n'
    '            animate={{ scale:1, rotate:0, opacity:1 }}\n'
    '            transition={{ type:"spring", stiffness:260, damping:12 }}\n'
    '            style={{fontSize:"13px"}}>\n'
    '            ' + skull + '\n'
    '          </motion.span>\n'
    '        )}\n'
    '        {!isSunk&&isHit  && (\n'
    '          <motion.span\n'
    '            initial={{ y:-36, opacity:0, scale:0.5, rotate:-15 }}\n'
    '            animate={{ y:0, opacity:1, scale:1, rotate:0 }}\n'
    '            transition={{ type:"spring", stiffness:300, damping:14 }}\n'
    '            style={{fontSize:"13px"}}>\n'
    '            ' + boom + '\n'
    '          </motion.span>\n'
    '        )}\n'
    '        {isMiss  && (\n'
    '          <div style={{position:"relative", width:"5px", height:"5px"}}>\n'
    '            <motion.div\n'
    '              initial={{ scale:0, opacity:0.7 }}\n'
    '              animate={{ scale:3, opacity:0 }}\n'
    '              transition={{ duration:0.6, ease:"easeOut" }}\n'
    '              style={{position:"absolute", inset:0, borderRadius:"50%", border:"1.5px solid #4fc3f7"}}\n'
    '            />\n'
    '            <motion.div\n'
    '              initial={{ y:-30, opacity:0, scale:0.4 }}\n'
    '              animate={{ y:0, opacity:1, scale:1 }}\n'
    '              transition={{ type:"spring", stiffness:260, damping:16 }}\n'
    '              style={{width:"5px",height:"5px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}\n'
    '            />\n'
    '          </div>\n'
    '        )}\n'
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
    '        {ss&&isSunk&&(()=>{\n'
    '          const { ship, isHorizontal } = ss;\n'
    '          const info = SHIPS_INFO.find(s=>s.name===ship.name);\n'
    '          const size = info?.size||3;\n'
    '          const totalPx = size*CELL+(size-1)*2;\n'
    '          return (\n'
    '            <motion.div\n'
    '              initial={{ opacity:1, rotate:0, y:0 }}\n'
    '              animate={{ opacity:0, rotate: isHorizontal? -12 : 12, y:14 }}\n'
    '              transition={{ duration:1.4, ease:"easeIn" }}\n'
    '              style={{ position:"absolute",zIndex:3,left:"1px",top:"1px",width:isHorizontal?`${totalPx}px`:`${CELL-2}px`,height:isHorizontal?`${CELL-2}px`:`${totalPx}px`,pointerEvents:"none" }}>\n'
    '              <div style={{ width:"100%",height:"100%",background:isHorizontal?`linear-gradient(90deg,${info?.color}cc,${info?.color}88)`:`linear-gradient(180deg,${info?.color}cc,${info?.color}88)`,borderRadius:`${(CELL-2)/2}px`,border:`1.5px solid ${info?.color}`,boxShadow:`0 0 10px ${info?.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px" }}>\n'
    '                {info?.icon}\n'
    '              </div>\n'
    '            </motion.div>\n'
    '          );\n'
    '        })()}\n'
)

if old in content:
    content = content.replace(old, new)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: animaciones agregadas en Celda")
else:
    print("FALLO: el bloque no coincidio exacto")
