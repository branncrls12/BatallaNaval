import io
path = "frontend/components/JuegoLAN.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Insertar el componente ShipIcon justo despues de PARTICLE_OFFSETS
old0 = "const PARTICLE_OFFSETS = [\n  {x:-14,y:-14},{x:14,y:-14},{x:-18,y:0},{x:18,y:0},{x:-10,y:14},{x:10,y:14}\n];"
new0 = old0 + """

function ShipIcon({ name, isHorizontal, color }: { name:string; isHorizontal:boolean; color:string }) {
  let svg;
  switch(name) {
    case "Portaaviones":
      svg = (
        <svg viewBox="0 0 100 26" width="32" height="11">
          <rect x="4" y="8" width="88" height="10" rx="5" fill={color} opacity="0.95"/>
          <rect x="58" y="1" width="16" height="10" rx="2" fill={color} opacity="1"/>
          <line x1="10" y1="13" x2="86" y2="13" stroke="#0a1628" strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="4 3"/>
        </svg>
      );
      break;
    case "Acorazado":
      svg = (
        <svg viewBox="0 0 90 26" width="30" height="11">
          <path d="M6 13 Q10 3 20 3 H70 Q80 3 84 13 Q80 23 70 23 H20 Q10 23 6 13 Z" fill={color} opacity="0.95"/>
          <circle cx="32" cy="13" r="4.2" fill="#0a1628" opacity="0.55"/>
          <circle cx="58" cy="13" r="4.2" fill="#0a1628" opacity="0.55"/>
        </svg>
      );
      break;
    case "Destructor":
      svg = (
        <svg viewBox="0 0 80 24" width="27" height="10">
          <path d="M4 12 L18 4 H66 Q77 4 77 12 Q77 20 66 20 H18 Z" fill={color} opacity="0.95"/>
          <rect x="38" y="2" width="6" height="9" fill={color} opacity="1"/>
        </svg>
      );
      break;
    case "Submarino":
      svg = (
        <svg viewBox="0 0 80 24" width="27" height="10">
          <ellipse cx="40" cy="12" rx="35" ry="8" fill={color} opacity="0.95"/>
          <rect x="33" y="1" width="12" height="10" rx="2" fill={color} opacity="1"/>
          <line x1="39" y1="1" x2="39" y2="-5" stroke={color} strokeWidth="2.2"/>
        </svg>
      );
      break;
    case "Patrullero":
      svg = (
        <svg viewBox="0 0 50 22" width="19" height="9">
          <path d="M4 11 L15 2 H37 Q46 2 46 11 Q46 20 37 20 H15 Z" fill={color} opacity="0.95"/>
          <rect x="22" y="3" width="7" height="7" fill={color} opacity="1"/>
        </svg>
      );
      break;
    default:
      svg = null;
  }
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", transform: isHorizontal ? "none" : "rotate(90deg)" }}>
      {svg}
    </div>
  );
}
"""
if old0 in content:
    content = content.replace(old0, new0); cambios += 1
else:
    print("FALLO paso 1 (componente ShipIcon)")

# 2. Reemplazar ambas apariciones de {info?.icon} en el tablero por <ShipIcon .../>
old1 = "{info?.icon}"
count1 = content.count(old1)
new1 = '<ShipIcon name={info?.name||""} isHorizontal={isHorizontal} color="#ffffff" />'
if count1 > 0:
    content = content.replace(old1, new1)
    cambios += 1
    print(f"Se reemplazaron {count1} apariciones de {{info?.icon}}")
else:
    print("FALLO paso 2 (no se encontro {info?.icon})")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"JuegoLAN.tsx: {cambios}/2 cambios aplicados")
