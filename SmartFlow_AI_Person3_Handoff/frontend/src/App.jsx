import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import { Activity, Ambulance, Bell, Camera, CheckCircle2, Gauge, MapPin, Radio, ShieldAlert, Siren, Wifi, WifiOff } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet's default marker assets in Vite builds.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const DEMO = {
  ambulance: { number: "KA-05-AB-1234", driver: "Rajesh Kumar", destination: "City Hospital", eta: "08 min", risk: "HIGH" },
  junctions: [
    { id: "J1", status: "GREEN", note: "Priority granted" },
    { id: "J2", status: "PREPARING", note: "Awaiting ambulance ETA" },
    { id: "J3", status: "NORMAL", note: "Monitoring traffic" },
  ],
  alerts: [
    { level: "SOS", title: "Emergency response active", detail: "Demo alert · confirm with backend before operational use" },
    { level: "GPS", title: "GPS signal available", detail: "Demo status · not connected to a live GPS device" },
  ],
};

const route = [
  [12.9716, 77.5946],
  [12.9730, 77.6000],
  [12.9755, 77.6060],
  [12.9780, 77.6120],
];

function Stat({ icon: Icon, label, value, sub }) {
  return <div className="stat"><div className="stat-icon"><Icon size={19}/></div><div><div className="muted">{label}</div><div className="stat-value">{value}</div><div className="muted small">{sub}</div></div></div>;
}

export default function App() {
  const [active, setActive] = useState("Overview");
  const [backendState, setBackendState] = useState("Demo data");
  const [lastUpdate, setLastUpdate] = useState("Not connected");
  const [liveData, setLiveData] = useState(null);

  // Configure these Vite environment variables after receiving the backend team's URLs.
  const apiBase = import.meta.env.VITE_API_BASE_URL || "";
  const wsUrl = import.meta.env.VITE_WS_URL || "";

  useEffect(() => {
    if (!wsUrl) return;
    let socket;
    try {
      socket = new WebSocket(wsUrl);
      socket.onopen = () => setBackendState("WebSocket connected");
      socket.onmessage = (message) => {
        try {
          const data = JSON.parse(message.data);
          setLiveData(data);
          setLastUpdate(new Date().toLocaleTimeString());
        } catch { /* Ignore non-JSON messages. */ }
      };
      socket.onerror = () => setBackendState("WebSocket error");
      socket.onclose = () => setBackendState("WebSocket disconnected");
    } catch {
      setBackendState("WebSocket unavailable");
    }
    return () => socket?.close();
  }, [wsUrl]);

  useEffect(() => {
    if (!apiBase) return;
    fetch(`${apiBase}/health`)
      .then((r) => { if (!r.ok) throw new Error("Health check failed"); return r.json(); })
      .then(() => setBackendState("API reachable"))
      .catch(() => setBackendState("API not reachable"));
  }, [apiBase]);

  const junctions = liveData?.junctions || DEMO.junctions;
  const ambulance = liveData?.ambulance || DEMO.ambulance;
  const alerts = liveData?.alerts || DEMO.alerts;
  const center = useMemo(() => [12.9745, 77.6030], []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Siren size={22}/></div><div><b>SMARTFLOW AI</b><span>Emergency Traffic Intelligence</span></div></div>
        <div className="nav-label">WORKSPACE</div>
        {["Overview", "Live Monitoring", "Ambulances", "Junction Control", "Camera AI", "Alerts"].map((item) =>
          <button key={item} className={`nav-item ${active === item ? "selected" : ""}`} onClick={() => setActive(item)}>
            {item === "Overview" ? <Activity/> : item === "Live Monitoring" ? <MapPin/> : item === "Camera AI" ? <Camera/> : item === "Alerts" ? <Bell/> : item === "Junction Control" ? <Radio/> : <Ambulance/>}
            {item}
          </button>
        )}
        <div className="sidebar-bottom"><span className="live-dot"/> System demonstration mode</div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><div className="eyebrow">ADMIN CONSOLE / {active.toUpperCase()}</div><h1>{active}</h1><p className="muted">Ambulance priority coordination and junction monitoring</p></div>
          <div className="top-status"><span className="status-pill"><span className="live-dot"/>{backendState}</span><span className="muted small">Updated: {lastUpdate}</span></div>
        </header>

        <section className="stats-grid">
          <Stat icon={Ambulance} label="Active ambulance" value="01" sub="Demo ambulance record"/>
          <Stat icon={MapPin} label="Route distance" value="4.8 km" sub="Illustrative route"/>
          <Stat icon={Radio} label="Coordinated junctions" value={`${junctions.length}/3`} sub="J1 · J2 · J3"/>
          <Stat icon={Gauge} label="Emergency risk" value={ambulance.risk || "HIGH"} sub="Demo risk indicator"/>
        </section>

        <section className="content-grid">
          <div className="panel map-panel">
            <div className="panel-head"><div><h2>Ambulance live route</h2><p className="muted small">Illustrative Bengaluru map · sample coordinates</p></div><span className="tag blue"><MapPin size={13}/> ROUTE PREVIEW</span></div>
            <div className="map-wrap">
              <MapContainer center={center} zoom={14} scrollWheelZoom={true} style={{height:"100%",width:"100%"}}>
                <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
                <Polyline positions={route} pathOptions={{color:"#e44e5c",weight:5,opacity:.85}}/>
                {route.map((position, i) => <Marker key={i} position={position}><Popup>{i === 0 ? "Ambulance origin (demo)" : `Route point ${i}`}</Popup></Marker>)}
              </MapContainer>
            </div>
            <div className="map-legend"><span><i className="legend-red"/> Emergency route</span><span><i className="legend-blue"/> Junction markers</span></div>
          </div>

          <div className="panel ambulance-panel">
            <div className="panel-head"><div><h2>Ambulance details</h2><p className="muted small">Current emergency record</p></div><span className="tag red">PRIORITY</span></div>
            <div className="ambulance-icon"><Ambulance size={30}/></div>
            <div className="ambulance-number">{ambulance.number}</div>
            <div className="muted small">Assigned ambulance</div>
            <div className="detail-row"><span>Driver</span><b>{ambulance.driver}</b></div>
            <div className="detail-row"><span>Destination</span><b>{ambulance.destination}</b></div>
            <div className="detail-row"><span>Estimated arrival</span><b>{ambulance.eta}</b></div>
            <div className="detail-row"><span>Risk level</span><b className="risk">{ambulance.risk}</b></div>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel">
            <div className="panel-head"><div><h2>Junction signal status</h2><p className="muted small">Signal state from demo data unless backend is connected</p></div><Radio size={18}/></div>
            <div className="junction-list">{junctions.map((j) => <div className="junction" key={j.id}><div className="signal"><i className={j.status === "GREEN" ? "green" : j.status === "PREPARING" ? "amber" : "gray"}/></div><div className="junction-name"><b>{j.id}</b><span className="muted small">{j.note || "Status update"}</span></div><span className={`tag ${j.status === "GREEN" ? "green-tag" : "blue"}`}>{j.status}</span></div>)}</div>
          </div>
          <div className="panel">
            <div className="panel-head"><div><h2>Emergency alerts</h2><p className="muted small">System notifications</p></div><ShieldAlert size={18}/></div>
            {alerts.map((a, i) => <div className="alert-row" key={i}><div className="alert-icon"><Bell size={16}/></div><div><b>{a.title}</b><p className="muted small">{a.detail}</p></div><span className="tag red">{a.level}</span></div>)}
            <div className="camera-status"><Camera size={17}/><span>Camera AI: Colab prototype tested · not connected live</span></div>
          </div>
        </section>
        <footer>SMARTFLOW AI · Person 3 frontend and camera AI package · Demo values must be replaced by verified backend data.</footer>
      </main>
    </div>
  );
}
