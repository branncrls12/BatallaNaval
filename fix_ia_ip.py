import io
path = "frontend/app/page.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Agregar constante API dinamica, justo despues del import de framer-motion
old1 = 'import { motion } from "framer-motion";'
new1 = 'import { motion } from "framer-motion";\n\nconst API = typeof window !== "undefined" ? `http://${window.location.hostname}:8000` : "http://localhost:8000";'
if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1 (constante API)")

# 2. Reemplazar la IP fija en irAColocar
old2 = 'const res  = await fetch("http://192.168.0.24:8000/new_game");'
new2 = 'const res  = await fetch(`${API}/new_game`);'
if old2 in content:
    content = content.replace(old2, new2); cambios += 1
else:
    print("FALLO paso 2 (new_game)")

# 3. Reemplazar la IP fija en handleListo
old3 = 'await fetch("http://192.168.0.24:8000/set_player_board", {'
new3 = 'await fetch(`${API}/set_player_board`, {'
if old3 in content:
    content = content.replace(old3, new3); cambios += 1
else:
    print("FALLO paso 3 (set_player_board)")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"page.tsx: {cambios}/3 cambios aplicados")
