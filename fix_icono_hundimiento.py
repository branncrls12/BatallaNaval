import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

old = 'justifyContent:"center",fontSize:"14px" }}>'
new = 'justifyContent:"center",fontSize:"16px" }}>'

count = content.count(old)
if count > 0:
    content = content.replace(old, new)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print(f"OK: {count} ocurrencia(s) de 14px cambiadas a 16px")
else:
    print("No se encontro ninguna ocurrencia de 14px restante")
