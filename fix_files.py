import io

# ─── 1. BACKEND: backend/main.py ───────────────────────────────
backend_path = "backend/main.py"

old_backend = '''    except WebSocketDisconnect:
        sala["websockets"].pop(jugador_id, None)
        for jid, jws in sala["websockets"].items():
            try:
                await jws.send_text(json.dumps({
                    "tipo": "rival_desconectado",
                    "mensaje": "El rival se desconect\u00f3 de la partida",
                }))
            except:
                pass'''

new_backend = '''    except WebSocketDisconnect:
        # Solo eliminar/avisar si esta conexion que se desconecto sigue
        # siendo la conexion "activa" registrada para este jugador.
        if sala["websockets"].get(jugador_id) is ws:
            sala["websockets"].pop(jugador_id, None)
            for jid, jws in sala["websockets"].items():
                try:
                    await jws.send_text(json.dumps({
                        "tipo": "rival_desconectado",
                        "mensaje": "El rival se desconect\u00f3 de la partida",
                    }))
                except:
                    pass'''

with io.open(backend_path, "r", encoding="utf-8-sig") as f:
    content = f.read()

if old_backend in content:
    content = content.replace(old_backend, new_backend)
    with io.open(backend_path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: backend/main.py actualizado")
else:
    print("ADVERTENCIA: no se encontro el bloque esperado en backend/main.py (revisar a mano)")

# ─── 2. FRONTEND: frontend/components/JuegoLAN.tsx ─────────────
frontend_path = "frontend/components/JuegoLAN.tsx"

old_frontend = '''    ws.onerror = () => setMensaje("\u274c Error de conexi\u00f3n");
    return () => ws.close();'''

new_frontend = '''    ws.onerror = () => {
      console.warn("WebSocket error (puede ser temporal)");
    };

    ws.onclose = (e) => {
      if (!e.wasClean) {
        setMensaje("\u274c Se perdio la conexion con el servidor");
      }
    };

    return () => ws.close();'''

with io.open(frontend_path, "r", encoding="utf-8-sig") as f:
    content = f.read()

if old_frontend in content:
    content = content.replace(old_frontend, new_frontend)
    with io.open(frontend_path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: frontend/components/JuegoLAN.tsx actualizado")
else:
    print("ADVERTENCIA: no se encontro el bloque esperado en JuegoLAN.tsx (revisar a mano)")
