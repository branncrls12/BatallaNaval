import io

path = "frontend/components/SalaEspera.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

old1 = """const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const WS  = process.env.NEXT_PUBLIC_WS_URL  || "ws://localhost:8000";"""

new1 = """const API = typeof window !== "undefined" ? `http://${window.location.hostname}:8000` : "http://localhost:8000";
const WS  = typeof window !== "undefined" ? `ws://${window.location.hostname}:8000` : "ws://localhost:8000";"""

if old1 in content:
    content = content.replace(old1, new1)
    cambios += 1
else:
    print("FALLO paso 1 (declaracion de API/WS)")

old2 = """                1. El rival abre <span style={{color:"white",fontWeight:"700"}}>{API.replace("http://","").replace(":8000","").replace("localhost","TU_IP")}:3000</span><br/>"""

new2 = """                1. El rival abre <span style={{color:"white",fontWeight:"700"}}>{typeof window !== "undefined" ? window.location.hostname : "localhost"}:3000</span><br/>"""

if old2 in content:
    content = content.replace(old2, new2)
    cambios += 1
else:
    print("FALLO paso 2 (texto de instrucciones)")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"SalaEspera.tsx: {cambios}/2 cambios aplicados")
