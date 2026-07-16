from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random, uuid, json, asyncio, socket
from typing import Optional

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

games = {}
salas = {}

SHIPS = [
    {"name": "Portaaviones", "size": 5},
    {"name": "Acorazado",    "size": 4},
    {"name": "Destructor",   "size": 3},
    {"name": "Submarino",    "size": 3},
    {"name": "Patrullero",   "size": 2},
]

def crear_tablero():
    return [[None]*10 for _ in range(10)]

def colocar_barcos_ia():
    board = crear_tablero()
    ships = []
    for ship in SHIPS:
        colocado = False
        intentos = 0
        while not colocado and intentos < 1000:
            intentos += 1
            horiz = random.choice([True, False])
            if horiz:
                r = random.randint(0, 9)
                c = random.randint(0, 10 - ship["size"])
            else:
                r = random.randint(0, 10 - ship["size"])
                c = random.randint(0, 9)
            cells = [(r, c+i) if horiz else (r+i, c) for i in range(ship["size"])]
            ok = True
            for (br, bc) in cells:
                for dr in [-1,0,1]:
                    for dc in [-1,0,1]:
                        nr, nc = br+dr, bc+dc
                        if 0 <= nr < 10 and 0 <= nc < 10 and board[nr][nc] is not None:
                            ok = False
            if ok:
                for (br, bc) in cells:
                    board[br][bc] = ship["name"]
                ships.append({"name": ship["name"], "size": ship["size"], "cells": cells})
                colocado = True
    return board, ships

def ia_disparar(game):
    board  = game["player_board"]
    shots  = game["ai_shots"]
    hits   = game["ai_hits"]
    pendientes = [h for h in hits if not h.get("sunk")]
    if pendientes:
        ultimo = pendientes[-1]
        lr, lc = ultimo["row"], ultimo["col"]
        candidatos = []
        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr, nc = lr+dr, lc+dc
            if 0<=nr<10 and 0<=nc<10 and [nr,nc] not in shots:
                candidatos.append((nr,nc))
        if candidatos:
            return random.choice(candidatos)
    libres = [(r,c) for r in range(10) for c in range(10) if [r,c] not in shots and (r+c)%2==0]
    if not libres:
        libres = [(r,c) for r in range(10) for c in range(10) if [r,c] not in shots]
    if libres:
        return random.choice(libres)
    return (0,0)

class SetBoardData(BaseModel):
    game_id: str
    ships: list
    board: list

class ShootData(BaseModel):
    game_id: str
    row: int
    col: int

@app.get("/new_game")
def new_game():
    gid = str(uuid.uuid4())
    ai_board, ai_ships = colocar_barcos_ia()
    games[gid] = {
        "player_board": None,
        "player_ships": [],
        "ai_board":     ai_board,
        "ai_ships":     ai_ships,
        "player_shots": [],
        "ai_shots":     [],
        "ai_hits":      [],
        "status":       "waiting",
    }
    return {"game_id": gid}

@app.post("/set_player_board")
def set_player_board(data: SetBoardData):
    if data.game_id not in games:
        return {"error": "Juego no encontrado"}
    games[data.game_id]["player_board"] = data.board
    games[data.game_id]["player_ships"] = data.ships
    games[data.game_id]["status"]       = "playing"
    return {"ok": True}

@app.post("/shoot")
def shoot(data: ShootData):
    if data.game_id not in games:
        return {"error": "Juego no encontrado"}
    game = games[data.game_id]
    if game["status"] != "playing":
        return {"error": "Juego no activo"}
    r, c = data.row, data.col
    if [r,c] in game["player_shots"]:
        return {"error": "Ya disparaste aqui"}
    game["player_shots"].append([r,c])
    ai_board = game["ai_board"]
    ai_ships = game["ai_ships"]
    hit      = ai_board[r][c] is not None
    ship_name = ai_board[r][c] if hit else None
    sunk     = False
    if hit and ship_name:
        ship_obj = next((s for s in ai_ships if s["name"]==ship_name), None)
        if ship_obj:
            cells = ship_obj["cells"]
            sunk  = all([r2,c2] in game["player_shots"] or (r2==r and c2==c) for r2,c2 in cells)
    all_ai_cells = [cell for s in ai_ships for cell in s["cells"]]
    player_wins  = all([r2,c2] in game["player_shots"] for r2,c2 in all_ai_cells)
    if player_wins:
        game["status"] = "player_wins"
        return {"hit":hit,"sunk":sunk,"ship":ship_name,"status":"player_wins","ai_row":None,"ai_col":None,"ai_hit":False,"ai_sunk":False}
    ai_r, ai_c = ia_disparar(game)
    game["ai_shots"].append([ai_r, ai_c])
    player_board = game["player_board"]
    ai_hit = player_board[ai_r][ai_c] is not None
    ai_ship_name = player_board[ai_r][ai_c] if ai_hit else None
    ai_sunk = False
    if ai_hit and ai_ship_name:
        game["ai_hits"].append({"row":ai_r,"col":ai_c,"ship":ai_ship_name,"sunk":False})
        ship_obj = next((s for s in game["player_ships"] if s["name"]==ai_ship_name), None)
        if ship_obj:
            cells = ship_obj["cells"]
            ai_sunk = all([r2,c2] in game["ai_shots"] or (r2==ai_r and c2==ai_c) for r2,c2 in cells)
            if ai_sunk:
                for h in game["ai_hits"]:
                    if h["ship"]==ai_ship_name:
                        h["sunk"]=True
    all_player_cells = [cell for s in game["player_ships"] for cell in s["cells"]]
    opponent_wins    = all([r2,c2] in game["ai_shots"] for r2,c2 in all_player_cells)
    if opponent_wins:
        game["status"] = "opponent_wins"
    return {
        "hit": hit, "sunk": sunk, "ship": ship_name,
        "ai_row": ai_r, "ai_col": ai_c,
        "ai_hit": ai_hit, "ai_sunk": ai_sunk, "ai_ship": ai_ship_name,
        "status": game["status"],
    }

# --- SALAS 2 JUGADORES ---

TURN_TIMEOUT = 30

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

def obtener_ip_local():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "localhost"

@app.get("/mi_ip")
def mi_ip():
    return {"ip": obtener_ip_local()}

@app.get("/crear_sala")
def crear_sala():
    sala_id = str(random.randint(1000, 9999))
    while sala_id in salas:
        sala_id = str(random.randint(1000, 9999))
    salas[sala_id] = {
        "jugadores": {},
        "boards": {},
        "ships": {},
        "shots": {"j1": [], "j2": []},
        "turno": "j1",
        "status": "esperando",
        "websockets": {},
        "turno_task": None,
        "turno_id": 0,
        "nombres": {},
    }
    return {"sala_id": sala_id}

@app.get("/sala/{sala_id}")
def get_sala(sala_id: str):
    if sala_id not in salas:
        return {"error": "Sala no encontrada"}
    sala = salas[sala_id]
    return {
        "sala_id": sala_id,
        "jugadores": list(sala["jugadores"].keys()),
        "status": sala["status"],
        "turno": sala["turno"],
    }

@app.websocket("/ws/{sala_id}/{jugador_id}")
async def websocket_endpoint(ws: WebSocket, sala_id: str, jugador_id: str, nombre: str = Query("Jugador")):
    await ws.accept()

    if sala_id not in salas:
        await ws.send_text(json.dumps({"error": "Sala no encontrada"}))
        await ws.close()
        return

    sala = salas[sala_id]
    sala.setdefault("nombres", {})

    if len(sala["jugadores"]) >= 2 and jugador_id not in sala["jugadores"]:
        await ws.send_text(json.dumps({"error": "Sala llena"}))
        await ws.close()
        return

    if jugador_id not in sala["jugadores"]:
        rol = "j1" if len(sala["jugadores"]) == 0 else "j2"
        sala["jugadores"][jugador_id] = rol
    else:
        rol = sala["jugadores"][jugador_id]

    sala["nombres"][rol] = nombre
    sala["websockets"][jugador_id] = ws

    rival_rol = "j2" if rol == "j1" else "j1"
    nombre_rival_actual = sala["nombres"].get(rival_rol)

    await ws.send_text(json.dumps({
        "tipo": "conectado",
        "rol": rol,
        "sala_id": sala_id,
        "jugadores": len(sala["jugadores"]),
        "nombre_rival": nombre_rival_actual,
    }))

    for jid, jws in sala["websockets"].items():
        if jid != jugador_id:
            try:
                await jws.send_text(json.dumps({
                    "tipo": "jugador_unido",
                    "jugadores": len(sala["jugadores"]),
                    "nombre_rival": nombre,
                }))
            except:
                pass

    try:
        while True:
            data = await ws.receive_text()
            msg  = json.loads(data)

            if msg["tipo"] == "set_board":
                sala["boards"][rol] = msg["board"]
                sala["ships"][rol]  = msg["ships"]

                if len(sala["boards"]) == 2:
                    sala["status"] = "playing"
                    for jid, jws in sala["websockets"].items():
                        try:
                            await jws.send_text(json.dumps({
                                "tipo": "inicio",
                                "turno": sala["turno"],
                                "nombre_j1": sala["nombres"].get("j1", "Jugador 1"),
                                "nombre_j2": sala["nombres"].get("j2", "Jugador 2"),
                            }))
                        except:
                            pass
                    _iniciar_temporizador(sala_id)
                else:
                    await ws.send_text(json.dumps({
                        "tipo": "esperando_rival",
                        "mensaje": "Esperando que el rival coloque sus barcos..."
                    }))

            elif msg["tipo"] == "disparo":
                if sala["status"] != "playing":
                    await ws.send_text(json.dumps({"error": "Juego no activo"}))
                    continue

                if sala["turno"] != rol:
                    await ws.send_text(json.dumps({"error": "No es tu turno"}))
                    continue

                r, c = msg["row"], msg["col"]
                shots_key = rol
                rival_rol = "j2" if rol == "j1" else "j1"

                if [r,c] in sala["shots"][shots_key]:
                    await ws.send_text(json.dumps({"error": "Ya disparaste aqui"}))
                    continue

                sala["shots"][shots_key].append([r,c])
                rival_board = sala["boards"].get(rival_rol, [])
                hit   = len(rival_board) > r and rival_board[r][c] is not None
                ship_name = rival_board[r][c] if hit else None
                sunk  = False

                if hit and ship_name:
                    rival_ships = sala["ships"].get(rival_rol, [])
                    ship_obj = next((s for s in rival_ships if s["name"]==ship_name), None)
                    if ship_obj:
                        cells = ship_obj["cells"]
                        sunk  = all([r2,c2] in sala["shots"][shots_key] for r2,c2 in cells)

                all_rival_cells = []
                for s in sala["ships"].get(rival_rol, []):
                    all_rival_cells.extend(s["cells"])
                ganaste = all([r2,c2] in sala["shots"][shots_key] for r2,c2 in all_rival_cells)

                if ganaste:
                    sala["status"] = "terminado"

                resultado = {
                    "tipo": "resultado_disparo",
                    "row": r, "col": c,
                    "hit": hit, "sunk": sunk, "ship": ship_name,
                    "disparador": rol,
                    "status": "ganaste" if ganaste else "playing",
                }

                if not ganaste:
                    sala["turno"] = rival_rol

                for jid, jws in sala["websockets"].items():
                    try:
                        await jws.send_text(json.dumps(resultado))
                    except:
                        pass

                if not ganaste:
                    _iniciar_temporizador(sala_id)
                elif sala.get("turno_task") is not None:
                    sala["turno_task"].cancel()

    except WebSocketDisconnect:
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
                    pass
