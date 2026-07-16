import io

path = "backend/main.py"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

old = "import random, uuid, json, asyncio"
new = "import random, uuid, json, asyncio, socket"

if old in content:
    content = content.replace(old, new)
else:
    print("AVISO: no se encontro la linea de imports esperada, agregando socket manualmente")
    content = content.replace("import random, uuid, json", "import random, uuid, json, socket")

old2 = '''@app.get("/crear_sala")
def crear_sala():'''

new2 = '''def obtener_ip_local():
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
def crear_sala():'''

if old2 in content:
    content = content.replace(old2, new2)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: endpoint /mi_ip agregado en backend/main.py")
else:
    print("FALLO: no se encontro el punto de insercion en backend/main.py")
