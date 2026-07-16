import io

path = "frontend/components/SalaEspera.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Agregar estado para guardar la IP real del servidor
old = """  const [jugadorId]               = useState(() => "j_" + Math.random().toString(36).slice(2,8));"""
new = """  const [jugadorId]               = useState(() => "j_" + Math.random().toString(36).slice(2,8));
  const [ipServidor, setIpServidor] = useState<string>(typeof window !== "undefined" ? window.location.hostname : "localhost");

  useEffect(() => {
    fetch(`${API}/mi_ip`)
      .then(res => res.json())
      .then(data => { if (data.ip) setIpServidor(data.ip); })
      .catch(() => {});
  }, []);"""
if old in content:
    content = content.replace(old, new)
    cambios += 1
else:
    print("FALLO paso 1")

# 2. Agregar useEffect al import de react (por si no estaba)
old2 = '''import { useState } from "react";'''
new2 = '''import { useState, useEffect } from "react";'''
if old2 in content:
    content = content.replace(old2, new2)
    cambios += 1
else:
    print("FALLO paso 2 (puede que ya tenga useEffect importado, revisar)")

# 3. Usar ipServidor en vez de window.location.hostname en las instrucciones
old3 = """                1. El rival abre <span style={{color:"white",fontWeight:"700"}}>{typeof window !== "undefined" ? window.location.hostname : "localhost"}:3000</span><br/>"""
new3 = """                1. El rival abre <span style={{color:"white",fontWeight:"700"}}>{ipServidor}:3000</span><br/>"""
if old3 in content:
    content = content.replace(old3, new3)
    cambios += 1
else:
    print("FALLO paso 3")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"SalaEspera.tsx: {cambios}/3 cambios aplicados")
