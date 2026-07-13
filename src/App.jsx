import { useState, useEffect } from "react";

// ── Reglas de la variante ────────────────────────────────
// Secuencia de cartas por ronda, en loop constante. El pico es a 6 o a 7.
const seqFor = (max) => [1, 3, 5, max, 5, 3, 1];
const cardsFor = (round, max) => {
  const seq = seqFor(max);
  return seq[round % seq.length];
};
// Cumplió: 5 + lo cantado. No cumplió: 0.
const scoreFor = (bid, made) => (made ? 5 + bid : 0);

const T = {
  pano: "#14472E",
  panoDeep: "#0C2E1D",
  papel: "#F6EFDD",
  papelDim: "#E9DFC6",
  tinta: "#1E241C",
  rojo: "#B8362B",
  oro: "#D9A441",
  verdeClaro: "#2E7A4F",
};

const fontHead = "'Alfa Slab One', 'Georgia', serif";
const fontBody = "'Barlow', 'Helvetica Neue', sans-serif";

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Barlow:wght@400;600;700;800&display=swap');
      * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
      button { cursor: pointer; font-family: ${fontBody}; }
      button:focus-visible { outline: 3px solid ${T.oro}; outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
    `}</style>
  );
}

// ── Componentes chicos ───────────────────────────────────
function Chip({ children, color = T.oro, style }) {
  return (
    <span style={{
      display: "inline-block", padding: "2px 10px", borderRadius: 999,
      background: color, color: T.tinta, fontWeight: 800, fontSize: 12,
      letterSpacing: "0.06em", textTransform: "uppercase", ...style,
    }}>{children}</span>
  );
}

function Stepper({ value, min, max, onChange }) {
  const btn = {
    width: 44, height: 44, borderRadius: 10, border: "none",
    background: T.papelDim, color: T.tinta, fontSize: 22, fontWeight: 800,
    display: "flex", alignItems: "center", justifyContent: "center",
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <button style={{ ...btn, opacity: value <= min ? 0.35 : 1 }}
        disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="Menos">−</button>
      <div style={{
        minWidth: 44, textAlign: "center", fontFamily: fontHead,
        fontSize: 28, color: T.papel, lineHeight: 1,
      }}>{value}</div>
      <button style={{ ...btn, opacity: value >= max ? 0.35 : 1 }}
        disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Más">+</button>
    </div>
  );
}

function BigButton({ children, onClick, disabled, color = T.rojo }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: "100%", padding: "16px 20px", borderRadius: 14, border: "none",
      background: disabled ? "#5a6157" : color, color: T.papel,
      fontSize: 18, fontWeight: 800, letterSpacing: "0.04em",
      textTransform: "uppercase", opacity: disabled ? 0.6 : 1,
      boxShadow: disabled ? "none" : "0 4px 0 rgba(0,0,0,0.35)",
      transition: "transform 0.08s ease",
    }}>{children}</button>
  );
}

// ── Pantalla: setup ──────────────────────────────────────
function Setup({ onStart }) {
  const [names, setNames] = useState(["", ""]);
  const [maxCards, setMaxCards] = useState(6);
  const set = (i, v) => setNames(names.map((n, j) => (j === i ? v : n)));
  const ready = names.length >= 2 && names.every((n) => n.trim().length > 0);

  return (
    <div style={{ maxWidth: 460, margin: "0 auto", padding: "28px 18px 60px" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{
          fontFamily: fontHead, fontSize: 52, color: T.papel, lineHeight: 1,
          textShadow: `3px 3px 0 ${T.panoDeep}`,
        }}>BASTARDA</div>
        <div style={{ color: T.oro, fontWeight: 700, letterSpacing: "0.18em", fontSize: 13, marginTop: 8 }}>
          ANOTADOR · 5 + CANTO
        </div>
      </div>

      <div style={{
        background: T.panoDeep, borderRadius: 18, padding: 18,
        border: `2px solid ${T.verdeClaro}`,
      }}>
        <div style={{ color: T.papel, fontWeight: 800, marginBottom: 12, fontSize: 15 }}>
          Jugadores (en orden de mesa)
        </div>
        {names.map((n, i) => (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input
              value={n}
              onChange={(e) => set(i, e.target.value)}
              placeholder={`Jugador ${i + 1}`}
              style={{
                flex: 1, padding: "12px 14px", borderRadius: 10, border: "none",
                background: T.papel, color: T.tinta, fontSize: 16,
                fontFamily: fontBody, fontWeight: 600,
              }}
            />
            {names.length > 2 && (
              <button onClick={() => setNames(names.filter((_, j) => j !== i))}
                aria-label={`Quitar jugador ${i + 1}`}
                style={{
                  width: 46, borderRadius: 10, border: "none",
                  background: T.rojo, color: T.papel, fontSize: 18, fontWeight: 800,
                }}>✕</button>
            )}
          </div>
        ))}
        {names.length < 8 && (
          <button onClick={() => setNames([...names, ""])} style={{
            width: "100%", padding: "12px", borderRadius: 10,
            border: `2px dashed ${T.verdeClaro}`, background: "transparent",
            color: T.papel, fontWeight: 700, fontSize: 15, marginBottom: 6,
          }}>+ Agregar jugador</button>
        )}

        <div style={{ marginTop: 16 }}>
          <div style={{ color: T.papel, fontWeight: 800, marginBottom: 10, fontSize: 15 }}>
            Ronda máxima
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {[6, 7].map((m) => (
              <button key={m} onClick={() => setMaxCards(m)} style={{
                flex: 1, padding: "14px", borderRadius: 12,
                border: maxCards === m ? `3px solid ${T.oro}` : `2px solid ${T.verdeClaro}`,
                background: maxCards === m ? T.papel : "transparent",
                color: maxCards === m ? T.tinta : T.papel,
                fontFamily: fontHead, fontSize: 22,
              }}>
                a {m}
                <div style={{ fontFamily: fontBody, fontSize: 11, fontWeight: 700, opacity: 0.75, marginTop: 2 }}>
                  {seqFor(m).join("·")}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <BigButton disabled={!ready} onClick={() => onStart(names.map((n) => n.trim()), maxCards)}>
          Repartir la primera
        </BigButton>
      </div>
      <div style={{ color: T.papelDim, fontSize: 13, textAlign: "center", marginTop: 14, opacity: 0.8 }}>
        Rondas de {seqFor(maxCards).join(" · ")} cartas, en loop
      </div>
    </div>
  );
}

// ── Pantalla: juego ──────────────────────────────────────
export default function App() {
  const [players, setPlayers] = useState(null); // [{name}]
  const [scores, setScores] = useState([]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState("bid"); // bid | result
  const [bids, setBids] = useState([]);
  const [made, setMade] = useState([]); // true | false | null
  const [history, setHistory] = useState([]); // [{round, cards, rows:[{bid,made,pts}]}]
  const [showHistory, setShowHistory] = useState(false);
  const [maxCards, setMaxCards] = useState(6);
  const [confirmReset, setConfirmReset] = useState(false);
    const [loaded, setLoaded] = useState(false);

  // Restaurar partida guardada al abrir
  useEffect(() => {
    const saved = localStorage.getItem("bastarda");
    if (saved) {
      try {
        const s = JSON.parse(saved);
        setPlayers(s.players); setScores(s.scores); setRound(s.round);
        setPhase(s.phase); setBids(s.bids); setMade(s.made);
        setHistory(s.history); setMaxCards(s.maxCards);
      } catch {}
    }
    setLoaded(true);
  }, []);

  // Guardar cada cambio (solo después de restaurar)
  useEffect(() => {
    if (!loaded) return;
    if (players) {
      localStorage.setItem("bastarda", JSON.stringify({
        players, scores, round, phase, bids, made, history, maxCards
      }));
    } else {
      localStorage.removeItem("bastarda");
    }
  }, [loaded, players, scores, round, phase, bids, made, history, maxCards]);
  const start = (names, max) => {
    setPlayers(names.map((name) => ({ name })));
    setScores(names.map(() => 0));
    setRound(0);
    setPhase("bid");
    setBids(names.map(() => 0));
    setMade(names.map(() => null));
    setHistory([]);
    setMaxCards(max);
  };

  if (!players) {
    return (
      <div style={{ minHeight: "100vh", background: `radial-gradient(circle at 50% 20%, ${T.pano}, ${T.panoDeep})`, fontFamily: fontBody }}>
        <GlobalStyle />
        <Setup onStart={start} />
      </div>
    );
  }

  const cards = cardsFor(round, maxCards);
  const dealer = round % players.length;
  const bidSum = bids.reduce((a, b) => a + b, 0);
  const cierraJusto = bidSum === cards;
  const allMarked = made.every((m) => m !== null);
  const todosCumplen = allMarked && made.every((m) => m === true);

  const closeRound = () => {
    const rows = players.map((_, i) => ({
      bid: bids[i], made: made[i], pts: scoreFor(bids[i], made[i]),
    }));
    setScores(scores.map((s, i) => s + rows[i].pts));
    setHistory([...history, { round: round + 1, cards, rows }]);
    const next = round + 1;
    setRound(next);
    setPhase("bid");
    setBids(players.map(() => 0));
    setMade(players.map(() => null));
  };

  const ranking = players
    .map((p, i) => ({ ...p, i, score: scores[i] }))
    .sort((a, b) => b.score - a.score);
  const lastRows = history.length ? history[history.length - 1].rows : null;

  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(circle at 50% 0%, ${T.pano}, ${T.panoDeep})`, fontFamily: fontBody, paddingBottom: 40 }}>
      <GlobalStyle />
      <div style={{ maxWidth: 460, margin: "0 auto", padding: "20px 16px" }}>

        {/* Header de ronda */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: fontHead, fontSize: 30, color: T.papel, lineHeight: 1 }}>
              Ronda {round + 1}
            </div>
            <div style={{ color: T.oro, fontWeight: 700, fontSize: 13, marginTop: 4 }}>
              Reparte: {players[dealer].name}
            </div>
          </div>
          <div style={{
            width: 64, height: 84, borderRadius: 10, background: T.papel,
            border: `3px solid ${T.rojo}`, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            boxShadow: "3px 3px 0 rgba(0,0,0,0.35)",
          }}>
            <div style={{ fontFamily: fontHead, fontSize: 30, color: T.rojo, lineHeight: 1 }}>{cards}</div>
            <div style={{ fontSize: 10, fontWeight: 800, color: T.tinta, letterSpacing: "0.08em" }}>
              {cards === 1 ? "CARTA" : "CARTAS"}
            </div>
          </div>
        </div>

        {/* ── Fase de canto ── */}
        {phase === "bid" && (
          <>
            <Chip>¿Cuántas van?</Chip>
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              {players.map((p, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: T.panoDeep, borderRadius: 14, padding: "12px 14px",
                  border: `2px solid ${i === dealer ? T.oro : "transparent"}`,
                }}>
                  <div style={{ color: T.papel, fontWeight: 700, fontSize: 17 }}>
                    {p.name}
                    {i === dealer && <span style={{ color: T.oro, fontSize: 12, marginLeft: 8 }}>reparte</span>}
                  </div>
                  <Stepper value={bids[i]} min={0} max={cards}
                    onChange={(v) => setBids(bids.map((b, j) => (j === i ? v : b)))} />
                </div>
              ))}
            </div>

            <div style={{
              marginTop: 14, padding: "10px 14px", borderRadius: 12,
              background: cierraJusto ? T.rojo : "rgba(0,0,0,0.25)",
              color: T.papel, fontWeight: 700, fontSize: 14, textAlign: "center",
            }}>
              {cierraJusto
                ? `🚫 Cantadas ${bidSum} de ${cards} — no puede cerrar justo, alguien tiene que cambiar el canto`
                : `Cantadas ${bidSum} de ${cards}`}
            </div>

            <div style={{ marginTop: 14 }}>
              <BigButton color={T.verdeClaro} disabled={cierraJusto} onClick={() => setPhase("result")}>
                Jugar la mano →
              </BigButton>
            </div>
          </>
        )}

        {/* ── Fase de resultado ── */}
        {phase === "result" && (
          <>
            <Chip color={T.rojo} style={{ color: T.papel }}>¿Quién cumplió?</Chip>
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              {players.map((p, i) => {
                const m = made[i];
                return (
                  <div key={i} style={{
                    background: T.panoDeep, borderRadius: 14, padding: "12px 14px",
                    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: T.papel, fontWeight: 700, fontSize: 17, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                      <div style={{ color: T.papelDim, fontSize: 13 }}>
                        cantó {bids[i]} · {m === true ? `+${5 + bids[i]}` : m === false ? "+0" : "…"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setMade(made.map((x, j) => (j === i ? true : x)))} style={{
                        width: 56, height: 48, borderRadius: 10, border: "none",
                        fontSize: 20, fontWeight: 800,
                        background: m === true ? T.verdeClaro : T.papelDim,
                        color: m === true ? T.papel : T.tinta,
                      }} aria-label={`${p.name} cumplió`}>✓</button>
                      <button onClick={() => setMade(made.map((x, j) => (j === i ? false : x)))} style={{
                        width: 56, height: 48, borderRadius: 10, border: "none",
                        fontSize: 20, fontWeight: 800,
                        background: m === false ? T.rojo : T.papelDim,
                        color: m === false ? T.papel : T.tinta,
                      }} aria-label={`${p.name} bastardeó`}>✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
              <button onClick={() => setPhase("bid")} style={{
                padding: "16px 18px", borderRadius: 14, border: `2px solid ${T.papelDim}`,
                background: "transparent", color: T.papel, fontWeight: 800, fontSize: 15,
              }}>← Cantos</button>
              <div style={{ flex: 1 }}>
                <BigButton disabled={!allMarked || todosCumplen} onClick={closeRound}>
                  Cerrar ronda
                </BigButton>
              </div>
            </div>
            {todosCumplen && (
              <div style={{
                marginTop: 10, padding: "10px 14px", borderRadius: 12,
                background: T.rojo, color: T.papel, fontWeight: 700, fontSize: 14, textAlign: "center",
              }}>
                🚫 Imposible que cumplan todos: los cantos no cierran, alguno bastardeó
              </div>
            )}
          </>
        )}

        {/* ── Tabla de posiciones ── */}
        <div style={{ marginTop: 26 }}>
          <div style={{
            background: T.papel, borderRadius: 16, overflow: "hidden",
            boxShadow: "0 6px 0 rgba(0,0,0,0.3)",
          }}>
            <div style={{
              background: T.rojo, color: T.papel, padding: "10px 16px",
              fontFamily: fontHead, fontSize: 18, letterSpacing: "0.02em",
            }}>Tabla</div>
            {ranking.map((p, pos) => {
              const last = lastRows ? lastRows[p.i] : null;
              return (
                <div key={p.i} style={{
                  display: "flex", alignItems: "center", padding: "10px 16px",
                  borderTop: `1px dashed ${T.papelDim}`,
                }}>
                  <div style={{ width: 26, fontWeight: 800, color: pos === 0 ? T.rojo : T.tinta, fontSize: 15 }}>
                    {pos + 1}º
                  </div>
                  <div style={{ flex: 1, fontWeight: 700, color: T.tinta, fontSize: 16 }}>{p.name}</div>
                  {last && (
                    <div style={{
                      fontSize: 13, fontWeight: 800, marginRight: 12,
                      color: last.pts > 0 ? T.verdeClaro : T.rojo,
                    }}>{last.pts > 0 ? `+${last.pts}` : "bastardeado"}</div>
                  )}
                  <div style={{ fontFamily: fontHead, fontSize: 24, color: T.tinta }}>{p.score}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Historial ── */}
        {history.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <button onClick={() => setShowHistory(!showHistory)} style={{
              width: "100%", padding: "10px", borderRadius: 12, border: "none",
              background: "rgba(0,0,0,0.25)", color: T.papelDim, fontWeight: 700, fontSize: 14,
            }}>{showHistory ? "Ocultar historial ▲" : `Historial de rondas (${history.length}) ▼`}</button>
            {showHistory && (
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                {[...history].reverse().map((h) => (
                  <div key={h.round} style={{
                    background: "rgba(0,0,0,0.25)", borderRadius: 12, padding: "10px 14px",
                    color: T.papel, fontSize: 13,
                  }}>
                    <div style={{ fontWeight: 800, color: T.oro, marginBottom: 4 }}>
                      Ronda {h.round} · {h.cards} {h.cards === 1 ? "carta" : "cartas"}
                    </div>
                    {h.rows.map((r, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                        <span>{players[i].name} cantó {r.bid}</span>
                        <span style={{ fontWeight: 800, color: r.pts > 0 ? "#7FD8A4" : "#E88" }}>
                          {r.pts > 0 ? `+${r.pts}` : "✕ 0"}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Nueva partida */}
        <div style={{ marginTop: 22, textAlign: "center" }}>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)}
              style={{
                background: "transparent", border: "none", color: T.papelDim,
                fontWeight: 700, fontSize: 13, textDecoration: "underline", opacity: 0.8,
              }}>Nueva partida</button>
          ) : (
            <div style={{
              background: "rgba(0,0,0,0.3)", borderRadius: 14, padding: 14,
              display: "flex", flexDirection: "column", gap: 10,
            }}>
              <div style={{ color: T.papel, fontWeight: 700, fontSize: 14 }}>
                ¿Terminar la partida? Se borra la tabla y el historial.
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setConfirmReset(false)} style={{
                  flex: 1, padding: "12px", borderRadius: 12,
                  border: `2px solid ${T.papelDim}`, background: "transparent",
                  color: T.papel, fontWeight: 800, fontSize: 14,
                }}>Seguir jugando</button>
                <button onClick={() => { setConfirmReset(false); setPlayers(null); }} style={{
                  flex: 1, padding: "12px", borderRadius: 12, border: "none",
                  background: T.rojo, color: T.papel, fontWeight: 800, fontSize: 14,
                }}>Sí, terminar</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
