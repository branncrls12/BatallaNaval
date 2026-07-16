import io

path = "frontend/components/PantallaVictoria.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

# 1. Agregar prop opcional "rival"
old1 = """interface Props {
  gano: boolean;
  stats: { disparos: number; impactos: number; tiempo: string };
  onMenuPrincipal: () => void;
  onJugarDeNuevo: () => void;
}"""
new1 = """interface Props {
  gano: boolean;
  stats: { disparos: number; impactos: number; tiempo: string };
  onMenuPrincipal: () => void;
  onJugarDeNuevo: () => void;
  rival?: string;
}"""
if old1 in content:
    content = content.replace(old1, new1)
    cambios += 1
else:
    print("FALLO paso 1")

# 2. Recibir el prop en la funcion
old2 = """export default function PantallaVictoria({ gano, stats, onMenuPrincipal, onJugarDeNuevo }: Props) {"""
new2 = """export default function PantallaVictoria({ gano, stats, onMenuPrincipal, onJugarDeNuevo, rival }: Props) {"""
if old2 in content:
    content = content.replace(old2, new2)
    cambios += 1
else:
    print("FALLO paso 2")

# 3. Usar el nombre del rival si viene, o "la IA" si no viene (modo 1 jugador)
old3 = """          {gano ? "🎉 Has hundido toda la flota enemiga" : "💥 La IA ha hundido toda tu flota"}"""
new3 = """          {gano
            ? (rival ? `🎉 Has hundido toda la flota de ${rival}` : "🎉 Has hundido toda la flota enemiga")
            : (rival ? `💥 ${rival} ha hundido toda tu flota` : "💥 La IA ha hundido toda tu flota")}"""
if old3 in content:
    content = content.replace(old3, new3)
    cambios += 1
else:
    print("FALLO paso 3")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"PantallaVictoria.tsx: {cambios}/3 cambios aplicados")
