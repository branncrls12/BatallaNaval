import io

path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

old = """          <PantallaVictoria
            gano={status==="ganaste"}
            stats={{ disparos:misShots.length, impactos:misShots.filter(([r,c])=>rivalBoard[r]?.[c]!=null).length, tiempo:"--:--" }}
            onMenuPrincipal={onVolver}
            onJugarDeNuevo={()=>window.location.reload()}
          />"""
new = """          <PantallaVictoria
            gano={status==="ganaste"}
            stats={{ disparos:misShots.length, impactos:misShots.filter(([r,c])=>rivalBoard[r]?.[c]!=null).length, tiempo:formatTime(tiempoPartida) }}
            onMenuPrincipal={onVolver}
            onJugarDeNuevo={()=>window.location.reload()}
            rival={rol==="j1" ? "JUGADOR 2" : "JUGADOR 1"}
          />"""
if old in content:
    content = content.replace(old, new)
    cambios += 1
else:
    print("FALLO paso 1")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/1 cambios aplicados")
