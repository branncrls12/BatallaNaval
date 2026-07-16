import io
path = "frontend/components/PantallaVictoria.tsx"
with io.open(path, "r", encoding="utf-8-sig") as f:
    content = f.read()

cambios = 0

old1 = """interface Props {
  gano: boolean;
  stats: { disparos: number; impactos: number; tiempo: string };
  onMenuPrincipal: () => void;
  onJugarDeNuevo: () => void;
  rival?: string;
}"""
new1 = """interface Props {
  gano: boolean;
  stats: { disparos: number; impactos: number; tiempo: string };
  onMenuPrincipal: () => void;
  onJugarDeNuevo: () => void;
  rival?: string;
  motivo?: string;
}"""
if old1 in content:
    content = content.replace(old1, new1); cambios += 1
else:
    print("FALLO paso 1")

old2 = """export default function PantallaVictoria({ gano, stats, onMenuPrincipal, onJugarDeNuevo, rival }: Props) {"""
new2 = """export default function PantallaVictoria({ gano, stats, onMenuPrincipal, onJugarDeNuevo, rival, motivo }: Props) {"""
if old2 in content:
    content = content.replace(old2, new2); cambios += 1
else:
    print("FALLO paso 2")

old3 = """          {gano
            ? (rival ? `\U0001F389 Has hundido toda la flota de ${rival}` : "\U0001F389 Has hundido toda la flota enemiga")
            : (rival ? `\U0001F4A5 ${rival} ha hundido toda tu flota` : "\U0001F4A5 La IA ha hundido toda tu flota")}"""
new3 = """          {motivo
            ? motivo
            : gano
              ? (rival ? `\U0001F389 Has hundido toda la flota de ${rival}` : "\U0001F389 Has hundido toda la flota enemiga")
              : (rival ? `\U0001F4A5 ${rival} ha hundido toda tu flota` : "\U0001F4A5 La IA ha hundido toda tu flota")}"""
if old3 in content:
    content = content.replace(old3, new3); cambios += 1
else:
    print("FALLO paso 3 (puede que el texto tenga tildes reales en vez de escapes, revisar)")

with io.open(path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print(f"PantallaVictoria.tsx: {cambios}/3 cambios aplicados")
