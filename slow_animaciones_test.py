import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

old1 = 'transition={{ type:"spring", stiffness:260, damping:12 }}'
new1 = 'transition={{ type:"spring", stiffness:40, damping:6 }}'
if old1 in content:
    content = content.replace(old1, new1); cambios += 1

old2 = 'transition={{ type:"spring", stiffness:300, damping:14 }}'
new2 = 'transition={{ type:"spring", stiffness:40, damping:8 }}'
if old2 in content:
    content = content.replace(old2, new2); cambios += 1

old3 = 'transition={{ duration:0.6, ease:"easeOut" }}'
new3 = 'transition={{ duration:2.5, ease:"easeOut" }}'
if old3 in content:
    content = content.replace(old3, new3); cambios += 1

old4 = 'transition={{ type:"spring", stiffness:260, damping:16 }}'
new4 = 'transition={{ type:"spring", stiffness:30, damping:6 }}'
if old4 in content:
    content = content.replace(old4, new4); cambios += 1

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/4 animaciones ralentizadas temporalmente")
