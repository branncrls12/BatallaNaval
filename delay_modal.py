import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

old1 = '''          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setModal({tipo, coord:coordStr(row,col), esIA:false});
        } else {
          setRivalShots(prev=>[...prev,[row,col]]);
          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setModal({tipo, coord:coordStr(row,col), esIA:true});
        }'''

new1 = '''          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setTimeout(()=>{ setModal({tipo, coord:coordStr(row,col), esIA:false}); }, 900);
        } else {
          setRivalShots(prev=>[...prev,[row,col]]);
          const tipo = sunk?"hundido":hit?"impacto":"agua";
          setTimeout(()=>{ setModal({tipo, coord:coordStr(row,col), esIA:true}); }, 900);
        }'''

if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/1 cambio aplicado (retraso del modal)")
