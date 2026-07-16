import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

old = 'setMotivoVictoria("\\\\U0001F4A5 Perdiste: abandonaste la partida");'
new = 'setMotivoVictoria("\U0001F4A5 Perdiste: abandonaste la partida");'

if old in content:
    content = content.replace(old, new)
    with io.open(path, "w", encoding="utf-8-sig") as f:
        f.write(content)
    print("OK: emoji corregido en abandonarPartida")
else:
    print("No se encontro el texto exacto, mostrando lo que hay:")
    idx = content.find("Perdiste: abandonaste")
    if idx != -1:
        print(repr(content[idx-40:idx+40]))
    else:
        print("Tampoco se encontro 'Perdiste: abandonaste' en el archivo")
