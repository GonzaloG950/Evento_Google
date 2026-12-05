import { useState, useRef } from "react";

const COL = ["#4285f4", "#ea4335", "#f9ab00", "#34a853"];

// Carga automáticamente todo lo que pongas en src/assets/imagenes/<seccion>/ y src/assets/videos/<seccion>/
const FOTOS = import.meta.glob("./assets/imagenes/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}", { eager: true, query: "?url", import: "default" });
const VIDEOS = import.meta.glob("./assets/videos/**/*.{mp4,webm,mov,MP4,WEBM,MOV}", { eager: true, query: "?url", import: "default" });
const porCarpeta = (mapa, carpeta) =>
  Object.entries(mapa)
    .filter(([ruta]) => ruta.includes(`/${carpeta}/`))
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([, url]) => url);

const CSS = `
:root{--bg:#f6f8fc;--card:#fff;--tx:#1f2937;--mut:#5f6b7a;--bd:#e3e8ef;--blue:#4285f4}
@media (prefers-color-scheme:dark){:root{--bg:#0f1420;--card:#171e2d;--tx:#e8edf5;--mut:#9aa7ba;--bd:#27314a}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
.gdg{background:var(--bg);color:var(--tx);font-family:'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;line-height:1.6;min-height:100vh}
.gdg .wrap{max-width:960px;margin:0 auto;padding:0 20px 60px}
.gdg header{padding:56px 0 24px;text-align:center}
.gdg .bar{display:flex;gap:6px;justify-content:center;margin-bottom:18px}.gdg .bar i{width:34px;height:8px;border-radius:4px}
.gdg h1{font-size:clamp(1.9rem,5vw,3rem);margin:0 0 8px;line-height:1.15}
.gdg .sub{color:var(--mut);margin:0}
.gdg nav{position:sticky;top:0;background:var(--bg);z-index:5;display:flex;gap:8px;overflow-x:auto;padding:10px 0;border-bottom:1px solid var(--bd)}
.gdg nav a{white-space:nowrap;text-decoration:none;color:var(--tx);border:1px solid var(--bd);background:var(--card);padding:6px 14px;border-radius:99px;font-size:.88rem}
.gdg section{margin-top:44px}
.gdg h2{font-size:1.6rem;margin:0 0 6px}
.gdg .tag{display:inline-block;font-size:.75rem;font-weight:600;color:#fff;padding:2px 10px;border-radius:99px;margin-bottom:8px}
.gdg .card{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:20px;margin-top:16px}
.gdg .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-top:14px}
.gdg .role{border-left:5px solid var(--blue);margin:0}.gdg .role h4{margin:0 0 4px}
.gdg .role p{margin:0;color:var(--mut);font-size:.93rem}
.gdg h4.sec{margin:20px 0 6px}
.gdg ul{padding-left:20px;margin:8px 0}.gdg li{margin:4px 0}
.gdg .car{border-radius:16px;overflow:hidden;background:var(--card);border:1px solid var(--bd);margin-top:16px}
.gdg .slide{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;color:var(--mut);text-align:center;padding:20px;background:repeating-linear-gradient(45deg,transparent 0 14px,rgba(128,128,128,.07) 14px 28px)}
.gdg .slide img,.gdg .slide video{width:100%;height:100%;object-fit:contain;background:#000}
.gdg .ctl{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-top:1px solid var(--bd);flex-wrap:wrap}
.gdg button{font:inherit;cursor:pointer;border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:10px;padding:6px 14px;font-size:.88rem}
.gdg button.pri{background:var(--blue);border-color:var(--blue);color:#fff}
.gdg .dots{display:flex;gap:6px}.gdg .dots b{width:9px;height:9px;border-radius:50%;background:var(--bd);cursor:pointer}.gdg .dots b.on{background:var(--blue)}
.gdg .spk{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px}
.gdg .spk label{font-weight:600;font-size:.9rem}
.gdg .spk input{flex:1;min-width:200px;font:inherit;padding:8px 12px;border-radius:10px;border:1px dashed var(--mut);background:transparent;color:var(--tx)}
.gdg .team{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.gdg .chip{display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--bd);padding:6px 14px 6px 6px;border-radius:99px}
.gdg .av{width:30px;height:30px;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.85rem}
.gdg footer{text-align:center;color:var(--mut);margin-top:56px;font-size:.88rem}
`;

const ROLES = [
  ["Orquestador", "Coordina a todos los agentes: recibe la solicitud, la divide en tareas y decide quién hace qué y en qué orden."],
  ["Explorador", "Busca y reúne información en fuentes, bases de datos y herramientas para dar contexto al resto del equipo."],
  ["Shadow", "Acompaña el proceso en segundo plano, observando y contrastando lo que hacen los demás agentes para detectar desvíos."],
  ["Juez", "Evalúa la calidad de las respuestas según criterios definidos y explica el porqué de su calificación."],
  ["Persona", "Representa al cliente o usuario final: su contexto, necesidades y forma de hablar, para que el agente responda a lo que realmente se necesita."],
];

function Carousel({ label, kind, images = [] }) {
  const [items, setItems] = useState(images);
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const isVideo = kind === "video";
  const n = items.length;

  const add = (e) => {
    const urls = [...e.target.files].map((f) => URL.createObjectURL(f));
    setItems((p) => [...p, ...urls]);
    setI(n);
    e.target.value = "";
  };

  return (
    <div className="car">
      <div className="slide">
        {n ? (
          isVideo ? (
            <video key={items[i]} src={items[i]} controls />
          ) : (
            <img src={items[i]} alt={label} />
          )
        ) : (
          <div>
            <div style={{ fontSize: "2rem" }}>{isVideo ? "🎬" : "📷"}</div>
            <div>{label}</div>
            <small>Pulsa “{isVideo ? "Agregar video" : "Agregar fotos"}” para subir tu contenido</small>
          </div>
        )}
      </div>
      <div className="ctl">
        <div>
          {!isVideo && n > 1 && <button onClick={() => setI((i - 1 + n) % n)}>‹</button>}{" "}
          {!isVideo && n > 1 && <button onClick={() => setI((i + 1) % n)}>›</button>}
        </div>
        <div className="dots">
          {!isVideo && items.map((_, k) => <b key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}
        </div>
        <div>
          <input ref={ref} type="file" hidden multiple={!isVideo} accept={isVideo ? "video/*" : "image/*"} onChange={add} />
          <button className="pri" onClick={() => ref.current.click()}>
            ＋ {isVideo ? "Agregar video" : "Agregar fotos"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Speakers({ value = "" }) {
  return (
    <div className="spk">
      <label>🎤 Conferencistas:</label>
      <input defaultValue={value} placeholder="Escribe aquí el nombre de los conferencistas" />
    </div>
  );
}

function Head({ n, color, title }) {
  return (
    <div>
      <span className="tag" style={{ background: color }}>{n}</span>
      <h2>{title}</h2>
    </div>
  );
}

function MiniCard({ title, color, children }) {
  return (
    <div className="card role" style={{ borderLeftColor: color }}>
      <h4>{title}</h4>
      <p>{children}</p>
    </div>
  );
}

export default function GdgEvento() {
  return (
    <div className="gdg">
      <style>{CSS}</style>
      <div className="wrap">
        <header>
          <div className="bar">{COL.map((c) => <i key={c} style={{ background: c }} />)}</div>
          <h1>Google Developer Groups</h1>
          <p className="sub">Mi experiencia en el evento: IA, agentes y buenas prácticas para programadores</p>
        </header>

        <nav>
          <a href="#intro">Introducción</a>
          <a href="#taller">Taller</a>
          <a href="#nube">Laptop a la nube</a>
          <a href="#interfaces">Interfaces</a>
          <a href="#juez">El juez</a>
        </nav>

        <section id="intro">
          <Head n="Bienvenida" color={COL[0]} title="Introducción" />
          <Carousel label="Fotos de bienvenida de Gonzalo García" images={porCarpeta(FOTOS, "intro")} />
          <div className="card">
            <p>Este evento de <b>Google Developer Groups</b> fue organizado por personas de Google y estuvo dirigido a programadores. Se habló de cómo debemos manejar la inteligencia artificial, de las distintas herramientas que ofrece Google y de conferencias que nos ayudan a reforzar conocimientos.</p>
            <p>En esta página encontrarás un recorrido por el taller <i>Granja de agentes</i> y tres conferencias, con fotos, videos y lo más importante que aprendimos.</p>
            <b>Asistimos:</b>
            <div className="team">
              {["Kevin Mosquera", "Nikol Vannesa Castañeda", "Gonzalo García"].map((nm, k) => (
                <div className="chip" key={nm}>
                  <span className="av" style={{ background: COL[k] }}>{nm[0]}</span>
                  {nm}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="taller">
          <Head n="Taller" color={COL[1]} title="Granja de agentes" />
          <Carousel label="Fotos del taller Granja de agentes" images={porCarpeta(FOTOS, "taller")} />
          <div className="card">
            <p>El taller nos enseñó que un agente de IA no funciona bien por sí solo: necesita una estructura clara. Trabajamos con <b>cuatro roles</b> que se complementan, y aprendimos a escuchar al cliente, entender su verdadero problema y analizarlo antes de construir cualquier solución.</p>
            <p>Cerramos con una práctica con agentes de bancos, donde vimos en acción cómo el orquestador, el explorador, el shadow y el juez hacen que un agente sea confiable. La lección más importante: cuando algo falla, <b>los humanos siguen siendo necesarios</b> para detectar el problema y corregirlo.</p>
            <div className="grid">
              {ROLES.map((r, k) => <MiniCard key={r[0]} title={r[0]} color={COL[k % 4]}>{r[1]}</MiniCard>)}
            </div>
            <ul>
              <li>Cómo manejar a un cliente y entender qué necesita.</li>
              <li>Cómo analizar una problemática antes de construir la solución.</li>
              <li>Práctica con agentes de bancos aplicando los roles.</li>
              <li>Los humanos son necesarios para corregir los errores del agente.</li>
            </ul>
          </div>
          <h3 style={{ marginTop: 24 }}>🎬 Video: preguntas a Nikol Vannesa</h3>
          <Carousel kind="video" label="Video del taller: preguntas a Nikol Vannesa Castañeda" images={porCarpeta(VIDEOS, "taller")} />
          <Speakers />
        </section>

        <section id="nube">
          <Head n="Conferencia" color={COL[2]} title="De tu agente en la laptop a la nube" />
          <Carousel label="Fotos de la conferencia: de tu laptop a la nube" images={porCarpeta(FOTOS, "nube")} />
          <div className="card">
            <p>Juan Pablo Guerra, Solutions Architect de NVIDIA, presentó un mapa para llevar un agente de IA desde la idea en nuestra laptop hasta producción en la nube: qué herramientas usar para crearlo y dónde ejecutarlo. Su mensaje final: <b>empieza simple, mide cada paso y escala con intención</b>.</p>
            <div className="grid">
              <MiniCard title="De reglas a intención" color="#f9ab00">Con reglas (if) hay que enumerar todos los casos y siempre falta uno. Con un LLM, el agente interpreta la intención y el contexto, aunque hay que validar su resultado.</MiniCard>
              <MiniCard title="¿Qué es un agente?" color="#f9ab00">Un sistema autónomo que recibe una tarea y usa LLMs y herramientas para decidir y ejecutar los pasos: razonar, planificar, criticar y repetir hasta lograr el objetivo.</MiniCard>
              <MiniCard title="Funciona en mi máquina… ¿y ahora?" color="#f9ab00">En producción hay miles de usuarios, memoria persistente, permisos mínimos, código no confiable aislado y costos por token. Lo difícil no es el agente, es todo lo que lo rodea.</MiniCard>
            </div>
            <h4 className="sec">Las piezas del stack</h4>
            <p>Un agente implica siete capas de decisiones: infraestructura (GPUs), servir modelos, modelos, frameworks, protocolos, ejecución, y gobierno y operación.</p>
            <ul>
              <li><b>Modelos:</b> Gemini (API gestionada, multimodal), Gemma (abierto y ligero, bajo costo) y Nemotron (abierto, para agentes y razonamiento). Se usa el modelo adecuado para cada paso.</li>
              <li><b>Modelos especialistas de NVIDIA:</b> para leer PDFs complejos, mantener el tema y moderar contenido, con NeMo Guardrails aplicando las políticas.</li>
              <li><b>Frameworks:</b> ADK de Google (multiagente, herramientas, memoria y evaluación), LangGraph, CrewAI y NeMo Agent Toolkit para medir y optimizar.</li>
              <li><b>Protocolos:</b> MCP conecta agentes con herramientas y datos (“el USB-C de las herramientas”); A2A permite que agentes de distintos frameworks y nubes colaboren.</li>
              <li><b>NVIDIA Blueprints:</b> flujos de referencia para no empezar desde cero, como Deep Researcher, RAG empresarial y análisis de vulnerabilidades.</li>
            </ul>
            <h4 className="sec">¿Dónde ejecutarlo? Mismo agente, tres hogares</h4>
            <div className="grid">
              <MiniCard title="Agent Runtime" color="#34a853">Totalmente gestionado: sesiones, Memory Bank y escalado. Ideal para enfocarse en la lógica del agente.</MiniCard>
              <MiniCard title="Cloud Run" color="#34a853">Tu contenedor sin gestionar servidores; escala a cero y se paga por uso. Ideal para APIs y prototipos que crecen.</MiniCard>
              <MiniCard title="GKE" color="#34a853">Kubernetes con control de redes, GPUs y autoscaling. Para plataformas, grandes cargas y cumplimiento.</MiniCard>
            </div>
            <h4 className="sec">Operar con criterio</h4>
            <ul>
              <li><b>Agente y modelo pueden vivir separados:</b> el agente llama a un endpoint de inferencia (Gemini API, Model Garden, NIM + Cloud Run o NIM/vLLM + GKE). Dónde ejecutas el agente y dónde sirves el modelo son decisiones independientes.</li>
              <li><b>Seguridad con OpenShell:</b> el agente corre en un sandbox aislado y un supervisor decide qué conexiones se permiten. Los límites viven fuera del agente.</li>
              <li><b>Observabilidad y costo:</b> no puedes optimizar lo que no mides. Trazas de llamadas y herramientas, calidad, latencia y costo por tarea, enrutar entre modelos y cachear contexto.</li>
            </ul>
            <h4 className="sec">Cómo decidir</h4>
            <ul>
              <li><b>Startup o prototipo:</b> ADK → Agent Runtime → Gemini API.</li>
              <li><b>Producto en crecimiento:</b> servicios independientes en Cloud Run (frontend, agente, MCP, modelo con GPU).</li>
              <li><b>Empresa o plataforma:</b> gateway, agentes en GKE y NIM con GPUs.</li>
            </ul>
            <p>Y se puede migrar cuando haga falta: se reutiliza la lógica y se adapta la operación.</p>
          </div>
          <Speakers value="Juan Pablo Guerra · Solutions Architect, NVIDIA" />
        </section>

        <section id="interfaces">
          <Head n="Conferencia" color={COL[3]} title="Interfaces que entienden lo que queremos hacer" />
          <Carousel label="Fotos de la conferencia: interfaces que entienden lo que queremos hacer" images={porCarpeta(FOTOS, "interfaces")} />
          <div className="card">
            <p>Esta conferencia mostró que una buena interfaz no obliga al usuario a navegar por menús: <b>entiende lo que quiere hacer</b> a partir de sus palabras y ejecuta la acción correcta. La clave está en el <b>if</b>: decidir qué hacer según lo que la persona dice, y saberle hablar a la IA para que traduzca esa intención en acciones concretas.</p>
            <ul>
              <li><b>Modelo de decisión:</b> decidir con IA generativa funciona, pero puede ser lento y caro. Un modelo de decisión elige la acción adecuada y deja la IA generativa para cuando realmente hace falta.</li>
              <li><b>API de Chrome:</b> un servicio en la nube que podemos aprovechar en nuestras aplicaciones para ganar capacidades de IA sin construirlo todo desde cero.</li>
              <li><b>Modelos probados en local:</b> Gemma 4 en CPU y EmbeddingGemma 2, pensados para correr en el propio equipo con decisiones rápidas y de bajo costo.</li>
              <li><b>Modelos probados en la nube:</b> Gemma 4 31B y Jev 1.14, para tareas que exigen más capacidad.</li>
              <li><b>If generado por IA:</b> no es una regla fija; toma decisiones según la pregunta o el dato que recibe e incluso puede reformular la pregunta antes de responder.</li>
            </ul>
            <p><b>Ejemplo con un videojuego:</b> un guardián y un mago reaccionaban de forma distinta según el dato que recibían, lo que mostró cómo la IA y estas herramientas permiten respuestas más adecuadas a cada situación. Se vieron varios ejemplos más en la misma línea.</p>
          </div>
          <Speakers />
        </section>

        <section id="juez">
          <Head n="Conferencia" color={COL[0]} title="El juez también se equivoca" />
          <Carousel label="Fotos de la conferencia: el juez también se equivoca" images={porCarpeta(FOTOS, "juez")} />
          <div className="card">
            <p>La idea central: no podemos confiar ciegamente en una IA para evaluar a otra, porque tanto el agente como el evaluador pueden fallar. Se presentó <b>GEval</b>, una metodología donde un modelo de lenguaje actúa como juez: se definen criterios, se establecen los pasos de evaluación y se asigna una puntuación con su explicación. A diferencia de accuracy, precision o recall, permite evaluar respuestas abiertas.</p>
            <p>Todo se explicó con el caso de un medio de noticias políticas con un asistente de IA sobre el Congreso de Estados Unidos, donde las respuestas debían ser correctas, relevantes y confiables.</p>
            <div className="grid">
              <MiniCard title="Caso 1 · Se equivocó el sistema" color={COL[1]}>Tras cambiar la arquitectura de un agente, pasó de 33 a 24 respuestas aprobadas de 42. La causa era el reranking, que descartaba artículos relevantes; las evals lo detectaron y se corrigió.</MiniCard>
              <MiniCard title="Caso 2 · Las evals ayudan a mejorar" color={COL[3]}>Un agente de encuestas subió del 67 % al 97 % de aprobación en dos semanas, ajustando el examen, la orquestación y los prompts.</MiniCard>
              <MiniCard title="Caso 3 · Se equivocó el juez" color={COL[2]}>El juez interpretó mal una fecha y calificó mal una respuesta. Además, cerca del 10 % de las preguntas cambiaba de resultado entre ejecuciones idénticas: los jueces también necesitan supervisión.</MiniCard>
              <MiniCard title="Caso 4 · Se equivocó el criterio" color={COL[0]}>Una rúbrica premiaba los resúmenes más detallados y algunos modelos superaron a la referencia humana, pero eso no era lo que el cliente necesitaba. El problema estaba en cómo se diseñó la evaluación.</MiniCard>
            </div>
            <p><b>El humano también se equivoca:</b> 13 de 42 referencias (Ground Truth) pedían información que los artículos no contenían, y cuatro referencias de encuestas no coincidían con la base de datos. Antes de culpar a la IA, hay que revisar las respuestas de referencia.</p>
            <p><b>Conclusión:</b> hay que supervisar al <i>agente</i> tras cada cambio, al <i>juez</i> (criterios y consistencia) y al <i>humano</i>. Este enfoque de <i>Human in the Loop</i> es clave con información sensible como leyes, votaciones y noticias políticas.</p>
          </div>
          <Speakers />
        </section>

        <footer>Gracias por visitar · Gonzalo García, Kevin Mosquera y Nikol Vannesa Castañeda</footer>
      </div>
    </div>
  );
}
