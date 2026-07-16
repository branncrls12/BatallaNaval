import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

old2 = """        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={onVolver}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \U0001F6AA ABANDONAR
        </motion.button>"""

new2 = """        <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={abandonarPartida}
          style={{ background:"rgba(244,67,54,0.15)", border:"1px solid rgba(244,67,54,0.4)", color:"#ef5350", padding:"8px 16px", borderRadius:"7px", cursor:"pointer", fontWeight:"700", fontSize:"12px" }}>
          \U0001F6AA ABANDONAR
        </motion.button>"""

if old2 in content:
    content = content.replace(old2, new2)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: boton ABANDONAR ahora llama a abandonarPartida")
else:
    print("FALLO: el texto sigue sin coincidir, hay que revisar manualmente")
