import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Agregar la funcion abandonarPartida justo antes de "const disparo ="
old1 = """  const disparo = (r:number,c:number) => {"""
new1 = """  const abandonarPartida = () => {
    if(status === "playing"){
      wsRef.current?.close();
      setMotivoVictoria("\\U0001F4A5 Perdiste: abandonaste la partida");
      setStatus("perdiste");
    } else {
      onVolver();
    }
  };

  const disparo = (r:number,c:number) => {"""
if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1")

# 2. Cambiar el boton ABANDONAR para que llame a abandonarPartida en vez de onVolver
old2 = """        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onVolver}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \\U0001F6AA ABANDONAR
        </motion.button>"""
new2 = """        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={abandonarPartida}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \\U0001F6AA ABANDONAR
        </motion.button>"""
if old2 in content:
    content = content.replace(old2, new2); cambios += 1
else:
    print("FALLO paso 2")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/2 cambios aplicados")
