import io
path = "backend/main.py"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

old = """    except WebSocketDisconnect:
        if sala["websockets"].get(jugador_id) is ws:
            sala["websockets"].pop(jugador_id, None)
            for jid, jws in sala["websockets"].items():
                try:
                    await jws.send_text(json.dumps({
                        "tipo": "rival_desconectado",
                        "mensaje": "El rival se desconecto de la partida",
                    }))
                except:
                    pass"""

new = """    except WebSocketDisconnect:
        if sala["websockets"].get(jugador_id) is ws:
            sala["websockets"].pop(jugador_id, None)
            estaba_jugando = sala["status"] == "playing"
            nombre_desconectado = sala.get("nombres", {}).get(rol, "Rival")
            if estaba_jugando:
                sala["status"] = "terminado"
                if sala.get("turno_task") is not None:
                    sala["turno_task"].cancel()
            for jid, jws in sala["websockets"].items():
                try:
                    await jws.send_text(json.dumps({
                        "tipo": "rival_desconectado",
                        "nombre_rival": nombre_desconectado,
                        "durante_juego": estaba_jugando,
                    }))
                except:
                    pass"""

if old in content:
    content = content.replace(old, new)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: backend/main.py actualizado")
else:
    print("FALLO: el bloque no coincidio")
