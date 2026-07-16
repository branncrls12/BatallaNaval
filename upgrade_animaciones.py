import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Agregar constante de offsets de particulas, justo despues de TURN_TIMEOUT
old0 = 'const TURN_TIMEOUT = 30;'
new0 = 'const TURN_TIMEOUT = 30;\nconst PARTICLE_OFFSETS = [\n  {x:-14,y:-14},{x:14,y:-14},{x:-18,y:0},{x:18,y:0},{x:-10,y:14},{x:10,y:14}\n];'
if old0 in content:
    content = content.replace(old0, new0); cambios += 1
else:
    print("FALLO paso 0 (constante)")

fuego = chr(0x1F525)
estrella = chr(0x2726)
boom = chr(0x1F4A5)
skull = chr(0x1F480)

# 2. Bloque de HUNDIDO con onda expansiva + particulas de fuego
old1 = (
    '        {isSunk  && (\n'
    '          <motion.span\n'
    '            initial={{ scale:0, rotate:-160, opacity:0 }}\n'
    '            animate={{ scale:1, rotate:0, opacity:1 }}\n'
    '            transition={{ type:"spring", stiffness:220, damping:14 }}\n'
    '            style={{fontSize:"13px"}}>\n'
    '            ' + skull + '\n'
    '          </motion.span>\n'
    '        )}\n'
)
new1 = (
    '        {isSunk  && (\n'
    '          <>\n'
    '            <motion.div\n'
    '              initial={{ scale:0.3, opacity:0.8 }}\n'
    '              animate={{ scale:2.6, opacity:0 }}\n'
    '              transition={{ duration:0.8, ease:"easeOut" }}\n'
    '              style={{position:"absolute", inset:0, borderRadius:"50%", background:"radial-gradient(circle, rgba(244,67,54,0.6), rgba(244,67,54,0))"}}\n'
    '            />\n'
    '            {PARTICLE_OFFSETS.map((p,i)=>(\n'
    '              <motion.span key={i}\n'
    '                initial={{ x:0, y:0, opacity:1, scale:1 }}\n'
    '                animate={{ x:p.x*1.4, y:p.y*1.4, opacity:0, scale:0.2 }}\n'
    '                transition={{ duration:0.7, delay:0.1, ease:"easeOut" }}\n'
    '                style={{position:"absolute", fontSize:"7px"}}>\n'
    '                ' + fuego + '\n'
    '              </motion.span>\n'
    '            ))}\n'
    '            <motion.span\n'
    '              initial={{ scale:0, rotate:-160, opacity:0 }}\n'
    '              animate={{ scale:[0,1.3,1], rotate:0, opacity:1 }}\n'
    '              transition={{ type:"spring", stiffness:220, damping:14 }}\n'
    '              style={{fontSize:"14px", position:"relative", zIndex:2}}>\n'
    '              ' + skull + '\n'
    '            </motion.span>\n'
    '          </>\n'
    '        )}\n'
)
if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1 (hundido)")

# 3. Bloque de IMPACTO con onda + chispas
old2 = (
    '        {!isSunk&&isHit  && (\n'
    '          <motion.span\n'
    '            initial={{ y:-36, opacity:0, scale:0.5, rotate:-15 }}\n'
    '            animate={{ y:0, opacity:1, scale:1, rotate:0 }}\n'
    '            transition={{ type:"spring", stiffness:260, damping:15 }}\n'
    '            style={{fontSize:"13px"}}>\n'
    '            ' + boom + '\n'
    '          </motion.span>\n'
    '        )}\n'
)
new2 = (
    '        {!isSunk&&isHit  && (\n'
    '          <>\n'
    '            <motion.div\n'
    '              initial={{ scale:0.3, opacity:0.7 }}\n'
    '              animate={{ scale:2.4, opacity:0 }}\n'
    '              transition={{ duration:0.5, ease:"easeOut" }}\n'
    '              style={{position:"absolute", inset:0, borderRadius:"50%", background:"radial-gradient(circle, rgba(255,111,0,0.55), rgba(244,67,54,0))"}}\n'
    '            />\n'
    '            {PARTICLE_OFFSETS.map((p,i)=>(\n'
    '              <motion.span key={i}\n'
    '                initial={{ x:0, y:0, opacity:1, scale:1 }}\n'
    '                animate={{ x:p.x, y:p.y, opacity:0, scale:0.3 }}\n'
    '                transition={{ duration:0.5, delay:0.05, ease:"easeOut" }}\n'
    '                style={{position:"absolute", fontSize:"6px"}}>\n'
    '                ' + estrella + '\n'
    '              </motion.span>\n'
    '            ))}\n'
    '            <motion.span\n'
    '              initial={{ y:-36, opacity:0, scale:0.5, rotate:-15 }}\n'
    '              animate={{ y:[-36,4,0], opacity:1, scale:[0.5,1.3,1], rotate:0 }}\n'
    '              transition={{ duration:0.5, times:[0,0.6,1], ease:"easeOut" }}\n'
    '              style={{fontSize:"14px", position:"relative", zIndex:2}}>\n'
    '              ' + boom + '\n'
    '            </motion.span>\n'
    '          </>\n'
    '        )}\n'
)
if old2 in content:
    content = content.replace(old2, new2); cambios += 1
else:
    print("FALLO paso 2 (impacto)")

# 4. Bloque de AGUA con doble onda + gotas
old3 = (
    '        {isMiss  && (\n'
    '          <div style={{position:"relative", width:"5px", height:"5px"}}>\n'
    '            <motion.div\n'
    '              initial={{ scale:0, opacity:0.7 }}\n'
    '              animate={{ scale:3, opacity:0 }}\n'
    '              transition={{ duration:0.7, ease:"easeOut" }}\n'
    '              style={{position:"absolute", inset:0, borderRadius:"50%", border:"1.5px solid #4fc3f7"}}\n'
    '            />\n'
    '            <motion.div\n'
    '              initial={{ y:-30, opacity:0, scale:0.4 }}\n'
    '              animate={{ y:0, opacity:1, scale:1 }}\n'
    '              transition={{ type:"spring", stiffness:240, damping:16 }}\n'
    '              style={{width:"5px",height:"5px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}\n'
    '            />\n'
    '          </div>\n'
    '        )}\n'
)
new3 = (
    '        {isMiss  && (\n'
    '          <div style={{position:"relative", width:"5px", height:"5px"}}>\n'
    '            <motion.div\n'
    '              initial={{ scale:0, opacity:0.7 }}\n'
    '              animate={{ scale:3, opacity:0 }}\n'
    '              transition={{ duration:0.7, ease:"easeOut" }}\n'
    '              style={{position:"absolute", inset:0, borderRadius:"50%", border:"1.5px solid #4fc3f7"}}\n'
    '            />\n'
    '            <motion.div\n'
    '              initial={{ scale:0, opacity:0.5 }}\n'
    '              animate={{ scale:2, opacity:0 }}\n'
    '              transition={{ duration:0.7, delay:0.15, ease:"easeOut" }}\n'
    '              style={{position:"absolute", inset:0, borderRadius:"50%", border:"1px solid #4fc3f7"}}\n'
    '            />\n'
    '            {[{x:-8,y:-6},{x:8,y:-6},{x:0,y:-9}].map((p,i)=>(\n'
    '              <motion.div key={i}\n'
    '                initial={{ x:0, y:0, opacity:1 }}\n'
    '                animate={{ x:p.x, y:p.y+6, opacity:0 }}\n'
    '                transition={{ duration:0.5, ease:"easeOut" }}\n'
    '                style={{position:"absolute", width:"2px", height:"2px", borderRadius:"50%", background:"#4fc3f7"}}\n'
    '              />\n'
    '            ))}\n'
    '            <motion.div\n'
    '              initial={{ y:-30, opacity:0, scale:0.4 }}\n'
    '              animate={{ y:0, opacity:1, scale:1 }}\n'
    '              transition={{ type:"spring", stiffness:240, damping:16 }}\n'
    '              style={{width:"5px",height:"5px",borderRadius:"50%",background:"radial-gradient(circle,#4fc3f7,#1565c0)",boxShadow:"0 0 6px rgba(79,195,247,0.8)"}}\n'
    '            />\n'
    '          </div>\n'
    '        )}\n'
)
if old3 in content:
    content = content.replace(old3, new3); cambios += 1
else:
    print("FALLO paso 3 (agua)")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/4 cambios aplicados (animaciones mejoradas)")
