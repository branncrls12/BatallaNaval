"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

interface Props {
  board: any[][];
  shots: number[][];
  ships?: any[];
  onShoot?: (row: number, col: number) => void;
  disabled?: boolean;
  showShips?: boolean;
  enemyBoard?: boolean;
}

const COLS = ["A","B","C","D","E","F","G","H","I","J"];

const SHIP_SIZES: Record<string, number> = {
  "Portaaviones": 5,
  "Acorazado": 4,
  "Destructor": 3,
  "Submarino": 3,
  "Patrullero": 2,
};

const SHIP_COLORS: Record<string, { bg: string; border: string; glow: string }> = {
  "Portaaviones": { bg: "linear-gradient(90deg, #1a237e, #283593, #1a237e)", border: "#3949ab", glow: "rgba(57,73,171,0.6)" },
  "Acorazado":    { bg: "linear-gradient(90deg, #4a148c, #6a1b9a, #4a148c)", border: "#7b1fa2", glow: "rgba(123,31,162,0.6)" },
  "Destructor":   { bg: "linear-gradient(90deg, #006064, #00838f, #006064)", border: "#0097a7", glow: "rgba(0,151,167,0.6)" },
  "Submarino":    { bg: "linear-gradient(90deg, #1b5e20, #2e7d32, #1b5e20)", border: "#388e3c", glow: "rgba(56,142,60,0.6)" },
  "Patrullero":   { bg: "linear-gradient(90deg, #e65100, #ef6c00, #e65100)", border: "#f57c00", glow: "rgba(245,124,0,0.6)" },
};

const ShipSVG = ({ name, isHorizontal, width, height }: { name: string; isHorizontal: boolean; width: number; height: number }) => {
  const colors = SHIP_COLORS[name] || SHIP_COLORS["Destructor"];

  const svgW = isHorizontal ? width : height;
  const svgH = isHorizontal ? height : width;

  const icons: Record<string, string> = {
    "Portaaviones": "✈",
    "Acorazado": "⚓",
    "Destructor": "🚢",
    "Submarino": "🤿",
    "Patrullero": "⛵",
  };

  return (
    <div style={{
      width: `${width}px`,
      height: `${height}px`,
      background: colors.bg,
      border: `2px solid ${colors.border}`,
      borderRadius: isHorizontal ? `${height/2}px` : `${width/2}px`,
      boxShadow: `0 0 12px ${colors.glow}, inset 0 1px 0 rgba(255,255,255,0.15)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-around",
      position: "relative",
      overflow: "hidden",
      transform: isHorizontal ? "none" : "none",
    }}>
      {/* Brillo superior */}
      <div style={{
        position: "absolute",
        top: 0, left: "10%", right: "10%",
        height: "40%",
        background: "linear-gradient(180deg, rgba(255,255,255,0.2), transparent)",
        borderRadius: "50%",
      }} />

      {/* Detalles del casco */}
      {Array.from({ length: SHIP_SIZES[name] || 3 }).map((_, i) => (
        <div key={i} style={{
          width: isHorizontal ? `${svgW / (SHIP_SIZES[name]+1) - 4}px` : `${svgH * 0.5}px`,
          height: isHorizontal ? `${svgH * 0.5}px` : `${svgW / (SHIP_SIZES[name]+1) - 4}px`,
          background: "rgba(255,255,255,0.12)",
          borderRadius: "50%",
          border: `1px solid ${colors.border}`,
          flexShrink: 0,
        }} />
      ))}

      {/* Icono central */}
      <div style={{
        position: "absolute",
        fontSize: Math.min(svgW, svgH) * 0.45,
        opacity: 0.7,
        filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.5))",
      }}>
        {icons[name]}
      </div>
    </div>
  );
};

export default function TableroGrid({ board, shots, ships, onShoot, disabled, showShips, enemyBoard }: Props) {
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);

  const isShot  = (r: number, c: number) => shots.some(s => s[0] === r && s[1] === c);
  const isHit   = (r: number, c: number) => isShot(r, c) && board[r]?.[c] !== null;
  const isMiss  = (r: number, c: number) => isShot(r, c) && board[r]?.[c] === null;

  const isSunk = (r: number, c: number) => {
    if (!ships || !isHit(r, c)) return false;
    const shipName = board[r]?.[c];
    if (!shipName) return false;
    const ship = ships.find(s => s.name === shipName);
    if (!ship) return false;
    return ship.cells.every((cell: number[]) => isShot(cell[0], cell[1]));
  };

  const getShipStart = (r: number, c: number) => {
    if (!showShips || !ships) return null;
    const shipName = board[r]?.[c];
    if (!shipName) return null;
    const ship = ships.find(s => s.name === shipName);
    if (!ship) return null;
    const first = ship.cells[0];
    if (first[0] !== r || first[1] !== c) return null;
    const last = ship.cells[ship.cells.length - 1];
    const isHorizontal = first[0] === last[0];
    return { ship, isHorizontal };
  };

  const getTooltip = (r: number, c: number) => {
    const coord = `${COLS[c]}${r + 1}`;
    if (enemyBoard) {
      if (isSunk(r, c))  return { coord, msg: "💀 ¡HUNDIDO!", color: "#ff6b35" };
      if (isHit(r, c))   return { coord, msg: "💥 ¡IMPACTO!", color: "#f44336" };
      if (isMiss(r, c))  return { coord, msg: "💧 Agua", color: "#2196f3" };
      return { coord, msg: "🎯 Disparar aquí", color: "#4fc3f7" };
    }
    const shipName = board[r]?.[c];
    if (shipName) return { coord, msg: `⚓ ${shipName}`, color: SHIP_COLORS[shipName]?.border || "#2196f3" };
    return { coord, msg: `📍 ${coord}`, color: "#546e7a" };
  };

  const CELL = 42;

  return (
    <div style={{ userSelect: "none", position: "relative" }}>
      {/* Header columnas */}
      <div style={{ display: "grid", gridTemplateColumns: `22px repeat(10, ${CELL}px)`, gap: "2px", marginBottom: "2px" }}>
        <div />
        {COLS.map(col => (
          <div key={col} style={{ textAlign: "center", fontSize: "11px", color: "#90caf9", fontWeight: "700", letterSpacing: "1px" }}>
            {col}
          </div>
        ))}
      </div>

      {/* Filas */}
      {Array.from({ length: 10 }).map((_, r) => (
        <div key={r} style={{ display: "grid", gridTemplateColumns: `22px repeat(10, ${CELL}px)`, gap: "2px", marginBottom: "2px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: "#90caf9", fontWeight: "700" }}>
            {r + 1}
          </div>
          {Array.from({ length: 10 }).map((_, c) => {
            const shipStart = getShipStart(r, c);
            const sunk = isSunk(r, c);
            const hit  = isHit(r, c);
            const miss = isMiss(r, c);
            const isHovered = hover?.r === r && hover?.c === c;
            const hasShipHere = showShips && board[r]?.[c] !== null;

            return (
              <motion.div
                key={c}
                onMouseEnter={() => setHover({ r, c })}
                onMouseLeave={() => setHover(null)}
                onClick={() => { if (!disabled && !isShot(r, c) && onShoot) onShoot(r, c); }}
                style={{
                  width: `${CELL}px`,
                  height: `${CELL}px`,
                  borderRadius: "4px",
                  border: sunk ? "1px solid #f44336"
                    : hit  ? "1px solid #f44336"
                    : miss ? "1px solid rgba(33,150,243,0.3)"
                    : isHovered && !disabled ? "1px solid #4fc3f7"
                    : hasShipHere ? "1px solid rgba(33,150,243,0.15)"
                    : "1px solid rgba(33,150,243,0.1)",
                  background: sunk ? "rgba(244,67,54,0.4)"
                    : hit  ? "rgba(244,67,54,0.25)"
                    : miss ? "rgba(33,150,243,0.06)"
                    : isHovered && !disabled && !isShot(r,c) ? "rgba(79,195,247,0.12)"
                    : "rgba(10,20,35,0.7)",
                  cursor: disabled || isShot(r, c) ? "default" : "crosshair",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  overflow: "visible",
                  transition: "all 0.15s ease",
                  boxShadow: isHovered && !disabled && !isShot(r,c) ? "0 0 10px rgba(79,195,247,0.3)" : "none",
                }}
              >
                {/* Contenido celda */}
                {sunk && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ fontSize: "18px", zIndex: 5 }}>💀</motion.span>}
                {!sunk && hit && (
                  <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} style={{ fontSize: "18px", zIndex: 5 }}>💥</motion.div>
                )}
                {miss && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{
                    width: "8px", height: "8px", borderRadius: "50%",
                    background: "radial-gradient(circle, #4fc3f7, #1565c0)",
                    boxShadow: "0 0 8px rgba(79,195,247,0.8)", zIndex: 5,
                  }} />
                )}
                {/* Mira al hacer hover */}
                {isHovered && !disabled && !isShot(r, c) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                      position: "absolute", inset: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "22px", zIndex: 6, pointerEvents: "none",
                    }}
                  >
                    🎯
                  </motion.div>
                )}

                {/* IMAGEN BARCO */}
                {shipStart && !hit && !sunk && (() => {
                  const { ship, isHorizontal } = shipStart;
                  const size = SHIP_SIZES[ship.name] || 3;
                  const totalPx = size * CELL + (size - 1) * 2;
                  return (
                    <div style={{
                      position: "absolute",
                      zIndex: 4,
                      left: "1px",
                      top: "1px",
                      width:  isHorizontal ? `${totalPx}px` : `${CELL - 2}px`,
                      height: isHorizontal ? `${CELL - 2}px` : `${totalPx}px`,
                      pointerEvents: "none",
                    }}>
                      <ShipSVG
                        name={ship.name}
                        isHorizontal={isHorizontal}
                        width={isHorizontal ? totalPx : CELL - 2}
                        height={isHorizontal ? CELL - 2 : totalPx}
                      />
                    </div>
                  );
                })()}

                {/* TOOLTIP */}
                <AnimatePresence>
                  {isHovered && (() => {
                    const tip = getTooltip(r, c);
                    return (
                      <motion.div
                        key="tooltip"
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        style={{
                          position: "absolute",
                          bottom: "110%",
                          left: "50%",
                          transform: "translateX(-50%)",
                          background: "linear-gradient(135deg, #0a0e1a, #112240)",
                          border: `1px solid ${tip.color}`,
                          borderRadius: "8px",
                          padding: "6px 12px",
                          whiteSpace: "nowrap",
                          zIndex: 100,
                          pointerEvents: "none",
                          boxShadow: `0 4px 20px rgba(0,0,0,0.6), 0 0 10px ${tip.color}44`,
                        }}
                      >
                        <div style={{ fontSize: "11px", color: tip.color, fontWeight: "800", letterSpacing: "1px" }}>
                          {tip.coord}
                        </div>
                        <div style={{ fontSize: "11px", color: "#cfd8dc", marginTop: "2px" }}>
                          {tip.msg}
                        </div>
                        {/* Flecha */}
                        <div style={{
                          position: "absolute",
                          bottom: "-5px", left: "50%",
                          transform: "translateX(-50%) rotate(45deg)",
                          width: "8px", height: "8px",
                          background: "#112240",
                          border: `1px solid ${tip.color}`,
                          borderTop: "none", borderLeft: "none",
                        }} />
                      </motion.div>
                    );
                  })()}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
