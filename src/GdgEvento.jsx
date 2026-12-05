import { useState, useEffect } from "react";
import "./styles.css";

// Todo lo que pongas en src/assets/imagenes/<seccion>/ (fotos y videos) aparece solo en su carrusel.
const ARCHIVOS = import.meta.glob("./assets/**/*.{jpg,jpeg,png,webp,mp4,webm,mov,JPG,JPEG,PNG,WEBP,MP4,WEBM,MOV}", { eager: true, query: "?url", import: "default" });
const esVideo = (u) => /\.(mp4|webm|mov)(\?|$)/i.test(u);
const archivos = (carpeta) =>
  Object.entries(ARCHIVOS)
    .filter(([ruta]) => ruta.includes(`/${carpeta}/`))
    .sort(([a], [b]) => esVideo(a) - esVideo(b) || a.localeCompare(b, undefined, { numeric: true }))
    .map(([, url]) => url);

const ASISTENTES = ["Kevin Mosquera", "Nikol Vannesa Castañeda", "Gonzalo García"];
const iniciales = (n) => n.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("");

const SESIONES = [
  {
    id: "taller", tipo: "Taller", titulo: "Granja de agentes", color: "#ea4335", carpeta: "imagenes/taller", video: "videos/taller",
    ponente: "Leonardo Del Valle",
    lead: "Un agente de IA no se sostiene solo: necesita roles claros, un cliente bien entendido y personas que corrijan lo que falla. El taller combinó teoría y una práctica con agentes de bancos.",
    detalles: [
      { t: "Los roles de un agente", items: [
        ["Orquestador", "Coordina a los demás agentes: recibe la solicitud, la divide en tareas y decide quién hace qué y en qué orden."],
        ["Explorador", "Busca y reúne información en fuentes, bases de datos y herramientas para darle contexto al equipo."],
        ["Shadow", "Acompaña el proceso en segundo plano, observando y contrastando lo que hacen los otros agentes para detectar desvíos."],
        ["Juez", "Evalúa la calidad de las respuestas según criterios definidos y explica su calificación."],
        ["Persona", "Representa al cliente o usuario final: su contexto, sus necesidades y su forma de hablar."]] },
      { t: "Del cliente al problema", items: [
        ["Manejar al cliente", "Escuchar con atención y entender qué necesita realmente antes de proponer una solución."],
        ["Analizar la problemática", "Descomponer el problema y definir qué papel cumple cada agente en la solución."],
        ["Práctica con agentes de bancos", "Aplicamos los roles a un caso bancario para ver por qué cada pilar es importante en un agente de IA."]] },
      { t: "Lo que nos llevamos", texto: "Los roles dan orden al trabajo de un agente, pero los humanos siguen siendo necesarios: son quienes detectan los problemas y los arreglan." },
    ],
  },
  {
    id: "nube", tipo: "Conferencia", titulo: "Tu agente, de tu laptop a la nube", color: "#fbbc04", carpeta: "imagenes/nube",
    ponente: "Juan Pablo Guerra", rol: "Solutions Architect, NVIDIA",
    lead: "Un mapa para llevar un agente desde la idea en tu laptop hasta producción: qué herramientas usar para crearlo y dónde ejecutarlo. El mensaje final: empieza simple, mide cada paso y escala con intención.",
    detalles: [
      { t: "Del if a la intención", texto: "Con reglas hay que enumerar todos los casos y siempre falta uno; con un LLM el agente interpreta la intención y el contexto, aunque su resultado debe validarse. Un agente recibe una meta, decide el siguiente paso y qué herramientas usar, ejecuta, observa y ajusta: razona, planifica, critica y repite hasta cumplir el objetivo." },
      { t: "Funciona en mi máquina… ¿y ahora?", items: [
        ["En tu laptop", "Un usuario, un proceso, sin estado persistente y con credenciales locales."],
        ["En producción", "Miles de usuarios, memoria persistente, permisos mínimos, código no confiable aislado, costos por token y trazabilidad. Lo difícil no es el agente, es todo lo que lo rodea."]] },
      { t: "El stack: siete capas de decisiones", items: [
        ["Infraestructura", "GPUs de Google Cloud, desde L4 hasta B200 y GB200."],
        ["Servir modelos", "API gestionada, Model Garden, NVIDIA NIM y vLLM."],
        ["Modelos", "Gemini (multimodal, sin operarlo), Gemma (abierto y ligero) y Nemotron (abierto, para agentes y razonamiento): el modelo adecuado para cada paso."],
        ["Frameworks", "ADK de Google (multiagente, herramientas, memoria y evaluación), LangGraph, CrewAI y NeMo Agent Toolkit para medir y optimizar."],
        ["Protocolos", "MCP conecta agentes con herramientas y datos; A2A conecta agentes entre frameworks y nubes diferentes."],
        ["Ejecución", "Agent Runtime, Cloud Run y GKE."],
        ["Gobierno y operación", "Identidad, sandbox, gateway y observabilidad."]] },
      { t: "Modelos especialistas y Blueprints", items: [
        ["Leer PDFs complejos", "Nemotron 3.5 Parse convierte páginas en texto, tablas y estructura."],
        ["Mantener el tema", "Llama Nemotron Topic Guard clasifica si la consulta respeta los temas permitidos."],
        ["Moderar contenido", "Nemotron Content Safety Reasoning 4B evalúa entradas y respuestas según una política; NeMo Guardrails la aplica."],
        ["NVIDIA Blueprints", "Workflows de referencia para no empezar de cero: investigación empresarial (Deep Researcher), RAG empresarial y análisis de vulnerabilidades."]] },
      { t: "¿Dónde ejecutarlo? Mismo agente, tres hogares", tabla: [
        ["Criterio", "Agent Runtime", "Cloud Run", "GKE"],
        ["Costo", "Pago por uso gestionado", "Pago por uso; escala a cero", "Clúster y recursos"],
        ["Control", "Entorno gestionado", "Tu contenedor", "Plataforma completa"],
        ["Escala", "Automática", "Automática", "Configurable"],
        ["Modelos / GPU", "Endpoints de modelos", "GPU según disponibilidad", "Amplia selección de GPUs"],
        ["Operación", "Mínima", "Baja", "Mayor"],
        ["Ideal para", "Agentes gestionados", "Servicios y APIs", "Plataformas y cargas grandes"]] },
      { t: "Operar con criterio", items: [
        ["Agente y modelo separados", "El agente llama a un endpoint de inferencia (Gemini API, Model Garden, NIM + Cloud Run o NIM/vLLM + GKE). Dónde corre el agente y dónde se sirve el modelo son decisiones independientes."],
        ["Seguridad con OpenShell", "El agente vive en un sandbox aislado sin salida directa a la red; un supervisor evalúa la política y solo abre conexiones aprobadas. Los límites viven fuera del agente."],
        ["Observabilidad y costo", "No puedes optimizar lo que no mides: trazas de llamadas y herramientas con OpenTelemetry, calidad, latencia y costo por tarea, enrutar entre modelos y cachear contexto."]] },
      { t: "Cómo decidir", items: [
        ["Startup o prototipo", "ADK → Agent Runtime → Gemini API, con menos infraestructura propia."],
        ["Producto en crecimiento", "Servicios independientes en Cloud Run: frontend, agente, MCP y modelo con GPU."],
        ["Empresa o plataforma", "Gateway, agentes en GKE y NIM con GPUs, con A2A hacia otros runtimes."],
        ["Pregunta final", "¿Deben el agente y el modelo ejecutarse en el mismo lugar? No: pueden ejecutarse por separado."]] },
    ],
  },
  {
    id: "interfaces", tipo: "Conferencia", titulo: "Interfaces que entienden lo que queremos hacer", color: "#34a853", carpeta: "imagenes/interfaces",
    ponente: "Agustín Barrientos",
    lead: "Una buena interfaz no obliga a navegar por menús: interpreta lo que decimos y ejecuta la acción correcta. La clave está en el if y en saber hablarle a la IA.",
    detalles: [
      { t: "El if y cómo hablarle a la IA", texto: "Se explicó la importancia de usar un if y de saber comunicarse con la IA: según nuestras palabras, la IA debe entender qué acciones ejecutar. Un buen planteamiento de la instrucción marca la diferencia entre una respuesta útil y una confusa." },
      { t: "Modelo de decisión", texto: "Un modelo de decisión elige qué hacer ante una entrada. Decidir con IA generativa puede ser lento y caro, por eso se explicó cómo funciona y cuándo conviene usarla frente a otras opciones." },
      { t: "API de Chrome", texto: "Se presentó una API de Chrome, un servicio en la nube que puede ayudar muchísimo y del que podemos sacar mucho provecho en nuestras aplicaciones." },
      { t: "Modelos que se probaron", tabla: [["Entorno", "Modelo"], ["Local", "Gemma 4 en CPU"], ["Local", "EmbeddingGemma 2"], ["Nube", "Gemma 4 31B"], ["Nube", "Jev 1.14"]] },
      { t: "If generado por IA", texto: "Un if generado por IA es mucho más flexible que uno escrito a mano: toma decisiones según la pregunta o el dato que recibe e incluso puede cambiar la pregunta antes de responder." },
      { t: "Ejemplo: el guardián y el mago", texto: "En un videojuego, un guardián y un mago tomaban decisiones según el dato que recibían. Así vimos cómo la IA y estas herramientas ayudan a mejorar las respuestas, con varios ejemplos más en la misma línea." },
    ],
  },
  {
    id: "juez", tipo: "Conferencia", titulo: "El juez también se equivoca", color: "#4285f4", carpeta: "imagenes/juez",
    ponente: "Ana María Rincón",
    lead: "No podemos confiar ciegamente en una IA para evaluar a otra: tanto el agente como el evaluador pueden fallar. Se presentó GEval, evaluaciones con un LLM como juez, aplicado a un asistente de IA sobre el Congreso de Estados Unidos.",
    detalles: [
      { t: "Evals y GEval", items: [
        ["Ground Truth", "Respuestas de referencia consideradas correctas."],
        ["Ejecución", "Hacer las preguntas al sistema real."],
        ["Puntaje", "Comparar las respuestas con los criterios definidos."],
        ["GEval en tres pasos", "Definir los criterios según las necesidades del cliente, establecer los pasos que seguirá el modelo y asignar una puntuación explicada. A diferencia de accuracy, precision o recall, evalúa respuestas abiertas."]] },
      { t: "Los cuatro casos", items: [
        ["1 · Se equivocó el sistema", "Tras cambiar un agente pasó de 33 a 24 respuestas aprobadas de 42: el reranking descartaba artículos relevantes. Las evals lo detectaron y se corrigió."],
        ["2 · Las evals permitieron mejorar", "Un agente de encuestas subió del 67 % al 97 % de aprobación en dos semanas, ajustando el examen, la orquestación y los prompts."],
        ["3 · Se equivocó el juez", "Interpretó mal una fecha y calificó mal una respuesta. Cerca del 10 % de las preguntas cambiaba de resultado entre ejecuciones idénticas."],
        ["4 · Se equivocó el criterio", "Una rúbrica premiaba los resúmenes más detallados y algunos modelos superaron a la referencia humana, pero no era lo que el cliente necesitaba. El fallo estaba en el diseño de la evaluación."]] },
      { t: "El humano también se equivoca", texto: "13 de 42 referencias pedían información que los artículos no contenían, y cuatro referencias de encuestas no coincidían con la base de datos. Antes de culpar a la IA, hay que comprobar que las respuestas de referencia sean correctas." },
      { t: "Qué hay que supervisar", items: [
        ["El agente", "Que responda bien después de cada cambio."],
        ["El juez", "Que sus criterios sean adecuados y sus resultados consistentes."],
        ["El humano", "Que los Ground Truths correspondan con la información real."],
        ["Human in the Loop", "Mantener supervisión humana, sobre todo con información sensible como leyes, votaciones y noticias políticas."]] },
      { t: "Glosario", tabla: [
        ["Concepto", "Significado"],
        ["GEval", "Metodología para evaluar respuestas de IA"],
        ["LLM as a Judge", "IA que califica las respuestas de otra IA"],
        ["Ground Truth", "Respuesta de referencia correcta"],
        ["Evals", "Pruebas para medir el rendimiento de un sistema"],
        ["Reranking", "Reordenamiento de resultados por relevancia"],
        ["Rúbrica", "Criterios utilizados para calificar"],
        ["Variance", "Variación de resultados entre ejecuciones"]] },
    ],
  },
];

function Album({ items, etiqueta }) {
  const [abierto, setAbierto] = useState(null);
  const n = items.length;

  useEffect(() => {
    if (abierto === null) return;
    const tecla = (e) => {
      if (e.key === "Escape") setAbierto(null);
      else if (e.key === "ArrowRight") setAbierto((a) => (a + 1) % n);
      else if (e.key === "ArrowLeft") setAbierto((a) => (a - 1 + n) % n);
    };
    window.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = "";
    };
  }, [abierto, n]);

  if (!n) return <div className="ph">{etiqueta}<small>Agrega archivos en la carpeta de esta sección</small></div>;

  const videos = items.filter(esVideo).length;
  const fotos = n - videos;
  const mover = (e, d) => { e.stopPropagation(); setAbierto((a) => (a + d + n) % n); };
  const cur = abierto === null ? null : items[abierto];

  return (
    <>
      <div className="album" aria-label={etiqueta}>
        {items.map((u, k) => (
          <button key={u} className="tile" onClick={() => setAbierto(k)} aria-label={`${esVideo(u) ? "Reproducir video" : "Ampliar foto"} ${k + 1}`}>
            {esVideo(u) ? (<><video src={`${u}#t=0.5`} preload="metadata" muted playsInline /><span className="play">▶</span></>) : <img src={u} alt={`${etiqueta} ${k + 1}`} loading="lazy" />}
          </button>
        ))}
      </div>
      <p className="cuenta">{[fotos && `${fotos} ${fotos === 1 ? "foto" : "fotos"}`, videos && `${videos} ${videos === 1 ? "video" : "videos"}`].filter(Boolean).join(" · ")}</p>
      {cur && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={etiqueta} onClick={() => setAbierto(null)}>
          <div className="lbbox" onClick={(e) => e.stopPropagation()}>
            {esVideo(cur) ? <video key={cur} src={cur} controls autoPlay /> : <img src={cur} alt={`${etiqueta} ${abierto + 1}`} />}
          </div>
          <button className="lbbtn lbx" aria-label="Cerrar" onClick={() => setAbierto(null)}>×</button>
          {n > 1 && (<>
            <button className="lbbtn lbp" aria-label="Anterior" onClick={(e) => mover(e, -1)}>‹</button>
            <button className="lbbtn lbn" aria-label="Siguiente" onClick={(e) => mover(e, 1)}>›</button>
          </>)}
          <div className="lbc">{abierto + 1} / {n}</div>
        </div>
      )}
    </>
  );
}

function Detalle({ d, abierto }) {
  return (
    <details className="det" open={abierto}>
      <summary>{d.t}</summary>
      {d.texto && <p>{d.texto}</p>}
      {d.items && <dl>{d.items.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
      {d.tabla && (
        <div className="tw"><table>
          <thead><tr>{d.tabla[0].map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{d.tabla.slice(1).map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
        </table></div>
      )}
    </details>
  );
}

function Sesion({ s }) {
  const videos = s.video ? archivos(s.video) : [];
  return (
    <section className="ses" id={s.id} style={{ "--ac": s.color }}>
      <header>
        <div className="kind">{s.tipo}</div>
        <h2>{s.titulo}</h2>
        <div className="spk">
          <span className="av">{iniciales(s.ponente)}</span>
          <div><strong>{s.ponente}</strong><span>{s.rol || "Ponente"}</span></div>
        </div>
      </header>
      <p className="lead2">{s.lead}</p>
      <Album items={archivos(s.carpeta)} etiqueta={`${s.tipo}: ${s.titulo}`} />
      {s.video && (
        <div className="vid">
          <h3>Video: preguntas a Nikol Vannesa Castañeda</h3>
          <Album items={videos} etiqueta="Video del taller" />
        </div>
      )}
      {s.detalles.map((d, k) => <Detalle key={d.t} d={d} abierto={k === 0} />)}
    </section>
  );
}

export default function GdgEvento() {
  return (
    <>
      <nav className="top">
        <div className="wrap">
          <span className="brand"><b>{"{"}</b> DevFest <b>{"}"}</b></span>
          <a href="#intro">Introducción</a>
          {SESIONES.map((s) => <a key={s.id} href={`#${s.id}`}>{s.id === "taller" ? "Taller" : s.titulo.split(",")[0].split(" ").slice(0, 3).join(" ")}</a>)}
        </div>
      </nav>
      <main className="wrap">
        <section className="hero" id="intro">
          <h1><i>{"{"}</i> DevFest Bogotá 2026 <i>{"}"}</i></h1>
          <p className="lead">Google Developer Groups reunió a programadores en la Universidad de La Sabana para hablar de cómo manejar la IA, las herramientas que ofrece Google y conferencias para reforzar conocimientos. Esta página recoge el taller y las tres conferencias a las que asistimos.</p>
          <div className="chips">
            {ASISTENTES.map((a) => <div className="chip" key={a}><span className="av">{iniciales(a)}</span>{a}</div>)}
          </div>
          <Album items={archivos("imagenes/intro")} etiqueta="Fotos de bienvenida de Gonzalo García" />
        </section>
        {SESIONES.map((s) => <Sesion key={s.id} s={s} />)}
        <footer>Resumen del evento por Gonzalo García, Kevin Mosquera y Nikol Vannesa Castañeda.</footer>
      </main>
    </>
  );
}
