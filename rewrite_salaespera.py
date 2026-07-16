content = """"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Props {
  onSalaLista: (salaId: string, jugadorId: string, rol: string, miNombre: string, nombreRival: string) => void;
  onVolver: () => void;
}

const API = typeof window !== "undefined" ? `http://${window.location.hostname}:8000` : "http://localhost:8000";
const WS  = typeof window !== "undefined" ? `ws://${window.location.hostname}:8000` : "ws://localhost:8000";

export default function SalaEspera({ onSalaLista, onVolver }: Props) {
  const [nombre,    setNombre]    = useState("");
  const [salaId,    setSalaId]    = useState("");
  const [salaInput, setSalaInput] = useState("");
  const [cargando,  setCargando]  = useState(false);
  const [error,     setError]     = useState("");
  const [esperando, setEsperando] = useState(false);
  const [jugadorId]               = useState(() => "j_" + Math.random().toString(36).slice(2,8));
  const [ipServidor, setIpServidor] = useState<string>(typeof window !== "undefined" ? window.location.hostname : "localhost");

  useEffect(() => {
    fetch(`${API}/mi_ip`)
      .then(res => res.json())
      .then(data => { if (data.ip) setIpServidor(data.ip); })
      .catch(() => {});
  }, []);

  const crearSala = async () => {
    if(!nombre.trim()){ setError("Ingresa tu nombre"); return; }
    setCargando(true); setError("");
    try {
      const res  = await fetch(`${API}/crear_sala`);
      const data = await res.json();
      setSalaId(data.sala_id);
      setEsperando(true);
      esperarRival(data.sala_id, "j1");
    } catch {
      setError("Error al conectar con el servidor");
    }
    setCargando(false);
  };

  const unirseASala = async () => {
    if(!nombre.trim()){ setError("Ingresa tu nombre"); return; }
    if(!salaInput.trim()){ setError("Ingresa el codigo de sala"); return; }
    setCargando(true); setError("");
    try {
      const res  = await fetch(`${API}/sala/${salaInput.trim()}`);
      const data = await res.json();
      if(data.error){ setError("Sala no encontrada"); setCargando(false); return; }
      setSalaId(salaInput.trim());
      esperarRival(salaInput.trim(), "j2");
    } catch {
      setError("Error al conectar con el servidor");
    }
    setCargando(false);
  };

  const esperarRival = (sid: string, rolEsperado: string) => {
    const nombreLimpio = nombre.trim();
    const ws = new WebSocket(`${WS}/ws/${sid}/${jugadorId}?nombre=${encodeURIComponent(nombreLimpio)}`);
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if(msg.tipo === "conectado" && msg.jugadores === 2){
        ws.close();
        const rivalDefault = msg.rol === "j1" ? "Jugador 2" : "Jugador 1";
        onSalaLista(sid, jugadorId, msg.rol, nombreLimpio, msg.nombre_rival || rivalDefault);
      }
      if(msg.tipo === "jugador_unido" && msg.jugadores === 2){
        ws.close();
        const rivalDefault = rolEsperado === "j1" ? "Jugador 2" : "Jugador 1";
        onSalaLista(sid, jugadorId, rolEsperado, nombreLimpio, msg.nombre_rival || rivalDefault);
      }
    };
    ws.onerror = () => setError("Error de conexion WebSocket");
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#070d1a,#0a1628)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Courier New',monospace", padding:"20px" }}>
      <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}}
        style={{ background:"linear-gradient(135deg,#0a0e1a,#112240)", border:"2px solid rgba(33,150,243,0.3)", borderRadius:"20px", padding:"40px", maxWidth:"440px", width:"100%", textAlign:"center", boxShadow:"0 0 60px rgba(33,150,243,0.15)" }}>

        <div style={{ fontSize:"48px", marginBottom:"12px" }}>\U0001F465</div>
        <h1 style={{ fontSize:"20px", fontWeight:"900", color:"white", letterSpacing:"4px", marginBottom:"6px" }}>2 JUGADORES</h1>
        <div style={{ color:"#546e7a", fontSize:"11px", letterSpacing:"2px", marginBottom:"28px" }}>MODO LOCAL VIA RED LAN</div>

        {!esperando && (
          <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
            <input value={nombre} onChange={e=>setNombre(e.target.value)}
              placeholder="TU NOMBRE" maxLength={16}
              style={{ padding:"14px", borderRadius:"10px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(33,150,243,0.3)", color:"white", fontSize:"14px", fontWeight:"700", textAlign:"center", fontFamily:"'Courier New',monospace", outline:"none" }}/>

            <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}}
              onClick={crearSala} disabled={cargando}
              style={{ padding:"18px", borderRadius:"12px", cursor:"pointer", background:"linear-gradient(135deg,#1565c0,#2196f3)", border:"2px solid rgba(33,150,243,0.6)", color:"white", fontSize:"14px", fontWeight:"900", letterSpacing:"3px" }}>
              {cargando ? "\u23f3 CREANDO..." : "\U0001F3E0 CREAR SALA"}
            </motion.button>

            <div style={{ color:"#546e7a", fontSize:"11px", letterSpacing:"2px" }}>-- O --</div>

            <div style={{ display:"flex", gap:"8px" }}>
              <input value={salaInput} onChange={e=>setSalaInput(e.target.value.toUpperCase())}
                placeholder="CODIGO DE SALA" maxLength={4}
                style={{ flex:1, padding:"14px", borderRadius:"10px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(33,150,243,0.3)", color:"white", fontSize:"16px", fontWeight:"900", letterSpacing:"6px", textAlign:"center", fontFamily:"'Courier New',monospace", outline:"none" }}/>
              <motion.button whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                onClick={unirseASala} disabled={cargando}
                style={{ padding:"14px 18px", borderRadius:"10px", cursor:"pointer", background:"linear-gradient(135deg,#2e7d32,#4caf50)", border:"2px solid rgba(76,175,80,0.5)", color:"white", fontSize:"13px", fontWeight:"900" }}>
                {cargando ? "\u23f3" : "UNIRSE"}
              </motion.button>
            </div>

            {error && (
              <div style={{ color:"#f44336", fontSize:"11px", background:"rgba(244,67,54,0.1)", border:"1px solid rgba(244,67,54,0.3)", borderRadius:"8px", padding:"10px" }}>
                \u274c {error}
              </div>
            )}
          </div>
        )}

        {esperando && (
          <div>
            <div style={{ background:"rgba(33,150,243,0.08)", border:"1px solid rgba(33,150,243,0.25)", borderRadius:"14px", padding:"24px", marginBottom:"20px" }}>
              <div style={{ color:"#546e7a", fontSize:"11px", letterSpacing:"2px", marginBottom:"10px" }}>CODIGO DE TU SALA</div>
              <div style={{ fontSize:"48px", fontWeight:"900", color:"white", letterSpacing:"12px" }}>{salaId}</div>
              <div style={{ color:"#2196f3", fontSize:"11px", marginTop:"8px" }}>Comparte este codigo con tu rival</div>
            </div>
            <motion.div animate={{ opacity:[0.4,1,0.4] }} transition={{ duration:1.5, repeat:Infinity }}
              style={{ color:"#90caf9", fontSize:"12px", letterSpacing:"2px", marginBottom:"20px" }}>
              \u23f3 Esperando que el rival se conecte...
            </motion.div>
            <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:"10px", padding:"14px", marginBottom:"20px", textAlign:"left" }}>
              <div style={{ color:"#546e7a", fontSize:"10px", letterSpacing:"2px", marginBottom:"8px" }}>\U0001F4A1 INSTRUCCIONES</div>
              <div style={{ color:"#90caf9", fontSize:"11px", lineHeight:"1.7" }}>
                1. El rival abre <span style={{color:"white",fontWeight:"700"}}>{ipServidor}:3000</span><br/>
                2. Va a <span style={{color:"white",fontWeight:"700"}}>2 JUGADORES -&gt; UNIRSE</span><br/>
                3. Ingresa el codigo <span style={{color:"#2196f3",fontWeight:"900"}}>{salaId}</span>
              </div>
            </div>
          </div>
        )}

        <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.97}} onClick={onVolver}
          style={{ width:"100%", marginTop:"8px", padding:"12px", borderRadius:"10px", cursor:"pointer", background:"transparent", border:"1px solid rgba(255,255,255,0.08)", color:"#546e7a", fontSize:"11px", letterSpacing:"2px" }}>
          \u2190 VOLVER AL MENU
        </motion.button>
      </motion.div>
    </div>
  );
}
"""

import io
with io.open("frontend/components/SalaEspera.tsx", "w", encoding="utf-8-sig") as f:
    f.write(content)
print("OK: SalaEspera.tsx reescrito")
