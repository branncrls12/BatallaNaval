import io

# ─────────────────────────────────────────────────────────────
# 1. BACKEND: backend/main.py
# ─────────────────────────────────────────────────────────────
backend_path = "backend/main.py"

with io.open(backend_path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios_backend = 0

# 1a. Agregar import de asyncio
old = "import random, uuid, json"
new = "import random, uuid, json, asyncio"
if old in content:
    content = content.replace(old, new)
    cambios_backend += 1

# 1b. Agregar campos turno_task / turno_id a la sala
old = '''    salas[sala_id] = {
        "jugadores": {},
        "boards": {},
        "ships": {},
        "shots": {"j1": [], "j2": []},
        "turno": "j1",
        "status": "esperando",
        "websockets": {},
    }'''
new = '''    salas[sala_id] = {
        "jugadores": {},
        "boards": {},
        "ships": {},
        "shots": {"j1": [], "j2": []},
        "turno": "j1",
        "status": "esperando",
        "websockets": {},
        "turno_task": None,
        "turno_id": 0,
    }'''
if old in content:
    content = content.replace(old, new)
    cambios_backend += 1

# 1c. Insertar funciones del temporizador antes de "/crear_sala"
old = '''@app.get("/crear_sala")
def crear_sala():'''
new = '''TURN_TIMEOUT = 30  # segundos por turno en modo 2 jugadores

async def _temporizador_turno(sala_id, turno_id_local):
    await asyncio.sleep(TURN_TIMEOUT)
    sala = salas.get(sala_id)
    if not sala:
        return
    if sala["status"] != "playing":
        return
    if sala["turno_id"] != turno_id_local:
        return

    turno_anterior = sala["turno"]
    nuevo_turno = "j2" if turno_anterior == "j1" else "j1"
    sala["turno"] = nuevo_turno

    for jid, jws in sala["websockets"].items():
        try:
            await jws.send_text(json.dumps({
                "tipo": "tiempo_agotado",
                "turno": nuevo_turno,
            }))
        except:
            pass

    _iniciar_temporizador(sala_id)

def _iniciar_temporizador(sala_id):
    sala = salas.get(sala_id)
    if not sala:
        return
    if sala.get("turno_task") is not None:
        sala["turno_task"].cancel()
    sala["turno_id"] += 1
    turno_id_local = sala["turno_id"]
    sala["turno_task"] = asyncio.create_task(_temporizador_turno(sala_id, turno_id_local))

@app.get("/crear_sala")
def crear_sala():'''
if old in content:
    content = content.replace(old, new)
    cambios_backend += 1

# 1d. Iniciar el temporizador cuando comienza la partida
old = '''                if len(sala["boards"]) == 2:
                    sala["status"] = "playing"
                    for jid, jws in sala["websockets"].items():
                        try:
                            await jws.send_text(json.dumps({
                                "tipo": "inicio",
                                "turno": sala["turno"],
                            }))
                        except:
                            pass
                else:'''
new = '''                if len(sala["boards"]) == 2:
                    sala["status"] = "playing"
                    for jid, jws in sala["websockets"].items():
                        try:
                            await jws.send_text(json.dumps({
                                "tipo": "inicio",
                                "turno": sala["turno"],
                            }))
                        except:
                            pass
                    _iniciar_temporizador(sala_id)
                else:'''
if old in content:
    content = content.replace(old, new)
    cambios_backend += 1

# 1e. Reiniciar el temporizador despues de cada disparo
old = '''                # Cambiar turno
                if not ganaste:
                    sala["turno"] = rival_rol

                # Enviar a ambos
                for jid, jws in sala["websockets"].items():
                    try:
                        await jws.send_text(json.dumps(resultado))
                    except:
                        pass'''
new = '''                # Cambiar turno
                if not ganaste:
                    sala["turno"] = rival_rol

                # Enviar a ambos
                for jid, jws in sala["websockets"].items():
                    try:
                        await jws.send_text(json.dumps(resultado))
                    except:
                        pass

                if not ganaste:
                    _iniciar_temporizador(sala_id)
                elif sala.get("turno_task") is not None:
                    sala["turno_task"].cancel()'''
if old in content:
    content = content.replace(old, new)
    cambios_backend += 1

with io.open(backend_path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"backend/main.py: {cambios_backend}/5 cambios aplicados")

# ─────────────────────────────────────────────────────────────
# 2. FRONTEND: frontend/components/JuegoLAN.tsx
# ─────────────────────────────────────────────────────────────
frontend_path = "frontend/components/JuegoLAN.tsx"

with io.open(frontend_path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios_frontend = 0

# 2a. Constante de tiempo por turno
old = 'const WS_BASE = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";'
new = old + '\nconst TURN_TIMEOUT = 30; // segundos por turno, debe coincidir con el backend'
if old in content:
    content = content.replace(old, new)
    cambios_frontend += 1

# 2b. Estado para el conteo regresivo
old = '''  const [modal,       setModal]       = useState<{tipo:"impacto"|"agua"|"hundido"|null;coord:string;esIA:boolean}>({tipo:null,coord:"",esIA:false});
  const wsRef = useRef<WebSocket|null>(null);'''
new = '''  const [modal,       setModal]       = useState<{tipo:"impacto"|"agua"|"hundido"|null;coord:string;esIA:boolean}>({tipo:null,coord:"",esIA:false});
  const [tiempoRestante, setTiempoRestante] = useState(TURN_TIMEOUT);
  const wsRef = useRef<WebSocket|null>(null);'''
if old in content:
    content = content.replace(old, new)
    cambios_frontend += 1

# 2c. Manejar el mensaje "tiempo_agotado" del servidor
old = '''      if(msg.tipo === "rival_desconectado") {
        setMensaje("\u274c El rival se desconect\u00f3 de la partida");
        setStatus("esperando");
      }
    };'''
new = '''      if(msg.tipo === "tiempo_agotado") {
        setTurno(msg.turno);
        setMensaje(msg.turno===rol ? "\u23f0 \u00a1Se acab\u00f3 el tiempo! Ahora es tu turno" : "\u23f0 Se acab\u00f3 tu tiempo, turno del rival");
      }

      if(msg.tipo === "rival_desconectado") {
        setMensaje("\u274c El rival se desconect\u00f3 de la partida");
        setStatus("esperando");
      }
    };'''
if old in content:
    content = content.replace(old, new)
    cambios_frontend += 1

# 2d. useEffect que corre la cuenta regresiva visual
old = '''    return () => ws.close();
  }, []);

  const cerrarModal = () => setModal({tipo:null,coord:"",esIA:false});'''
new = '''    return () => ws.close();
  }, []);

  useEffect(() => {
    if(status !== "playing" || modal.tipo !== null) return;
    setTiempoRestante(TURN_TIMEOUT);
    const interval = setInterval(() => {
      setTiempoRestante(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [turno, status, modal.tipo]);

  const cerrarModal = () => setModal({tipo:null,coord:"",esIA:false});'''
if old in content:
    content = content.replace(old, new)
    cambios_frontend += 1

# 2e. Mostrar el contador en el banner de mensaje
old = '''        <motion.div
          animate={esMiTurno?{scale:[1,1.04,1]}:{}}
          transition={{duration:0.8,repeat:esMiTurno?Infinity:0}}
          style={{ background:esMiTurno?"rgba(76,175,80,0.15)":"rgba(33,150,243,0.1)", border:`1px solid ${esMiTurno?"rgba(76,175,80,0.5)":"rgba(33,150,243,0.3)"}`, borderRadius:"8px", padding:"6px 16px", color:esMiTurno?"#4caf50":"#90caf9", fontSize:"12px", fontWeight:"700" }}>
          {mensaje}
        </motion.div>'''
new = '''        <motion.div
          animate={esMiTurno?{scale:[1,1.04,1]}:{}}
          transition={{duration:0.8,repeat:esMiTurno?Infinity:0}}
          style={{ background:esMiTurno?"rgba(76,175,80,0.15)":"rgba(33,150,243,0.1)", border:`1px solid ${esMiTurno?"rgba(76,175,80,0.5)":"rgba(33,150,243,0.3)"}`, borderRadius:"8px", padding:"6px 16px", color:esMiTurno?"#4caf50":"#90caf9", fontSize:"12px", fontWeight:"700", display:"flex", alignItems:"center", gap:"10px" }}>
          <span>{mensaje}</span>
          {status==="playing" && modal.tipo===null && (
            <span style={{ color: tiempoRestante<=10 ? "#f44336" : "inherit", fontWeight:"900" }}>
              \u23f1 {tiempoRestante}s
            </span>
          )}
        </motion.div>'''
if old in content:
    content = content.replace(old, new)
    cambios_frontend += 1

with io.open(frontend_path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"frontend/components/JuegoLAN.tsx: {cambios_frontend}/5 cambios aplicados")
