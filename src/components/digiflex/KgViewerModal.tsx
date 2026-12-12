import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { getKg } from "./api";
import type { KgInfo } from "./types";

export function KgViewerModal({ filename, onClose }: { filename: string; onClose: () => void }) {
  const [kg, setKg] = useState<KgInfo | null>(null);
  const [error, setError] = useState("");
  const [layout, setLayout] = useState("circle");

  useEffect(() => {
    getKg(filename)
      .then(setKg)
      .catch((e) => setError(String(e.message || e)));
  }, [filename]);

  return (
    <Modal title={`Knowledge Graph — ${filename}`} onClose={onClose} wide>
      {error && <div className="banner banner-error">{error}</div>}
      {!kg && !error && <div className="banner">Loading graph…</div>}
      {kg && (
        <>
          <p className="kg-stats">
            {kg.node_count} entities · {kg.rel_count} relationships — try the layout dropdown
            inside the graph
          </p>
          <label className="field-label">Graph layout<select value={layout} onChange={(e) => setLayout(e.target.value)}><option value="circle">Circle</option><option value="grid">Grid</option></select></label>
          <TransformWrapper minScale={0.2} maxScale={5} wheel={{ step: 0.05 }}>
            {({ zoomIn, zoomOut, resetTransform }) => <>
              <div className="graph-controls"><button className="btn btn-sm" onClick={() => zoomIn()}>Zoom in</button><button className="btn btn-sm" onClick={() => zoomOut()}>Zoom out</button><button className="btn btn-sm" onClick={() => resetTransform()}>Reset view</button></div>
              <TransformComponent wrapperStyle={{ width: "100%", height: "500px" }}>
                <svg width="900" height="500" role="img" aria-label="Knowledge graph">
                  {kg.edges.map((edge, i) => {
                    const a = kg.nodes.findIndex((n) => n.id === edge.source); const b = kg.nodes.findIndex((n) => n.id === edge.target);
                    const point = (index: number) => layout === "grid" ? {x:100+(index%5)*170,y:80+Math.floor(index/5)*100} : {x:450+190*Math.cos(index*2*Math.PI/kg.nodes.length),y:250+190*Math.sin(index*2*Math.PI/kg.nodes.length)};
                    const start = point(a); const end = point(b);
                    return <g key={i}><line x1={start.x} y1={start.y} x2={end.x} y2={end.y} className="graph-edge"/><text x={(start.x+end.x)/2} y={(start.y+end.y)/2} className="graph-edge-label">{edge.label}</text></g>;
                  })}
                  {kg.nodes.map((node, i) => {
                    const x = layout === "grid" ? 100+(i%5)*170 : 450+190*Math.cos(i*2*Math.PI/kg.nodes.length); const y = layout === "grid" ? 80+Math.floor(i/5)*100 : 250+190*Math.sin(i*2*Math.PI/kg.nodes.length);
                    return <g key={node.id}><title>{node.label} — {node.type}</title><circle cx={x} cy={y} r="22" className="graph-node"/><text x={x} y={y+38} textAnchor="middle" className="graph-label">{node.label.slice(0,24)}</text></g>;
                  })}
                </svg>
              </TransformComponent>
            </>}
          </TransformWrapper>
        </>
      )}
    </Modal>
  );
}