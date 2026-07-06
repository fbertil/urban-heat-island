import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import GeoRasterLayer from "georaster-layer-for-leaflet"
import parseGeoraster from "georaster"

const lstColorScale = [
  { value: "< 2°C", color: "#2166ac" },
  { value: "2 - 4°C", color: "#92c5de" },
  { value: "4 - 6°C", color: "#f4a582" },
  { value: "6 - 8°C", color: "#d6604d" },
  { value: "> 8°C", color: "#b2182b" },
]

const ndviColorScale = [
  { value: "< -0.06 (big loss)", color: "#a50026" },
  { value: "-0.06 to -0.02", color: "#f46d43" },
  { value: "-0.02 to 0.02", color: "#ffffbf" },
  { value: "0.02 to 0.06", color: "#74add1" },
  { value: "> 0.06 (big gain)", color: "#313695" },
]

function Legend({ activeLayer }) {
  const scale = activeLayer === "lst" ? lstColorScale : ndviColorScale
  const title = activeLayer === "lst"
    ? "Temperature Change (2002–2023)"
    : "Vegetation Change (2002–2023)"

  return (
    <div style={{
      position: "absolute",
      bottom: 30,
      right: 15,
      zIndex: 1000,
      background: "white",
      padding: "12px 16px",
      borderRadius: 8,
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      fontFamily: "sans-serif",
      fontSize: 13,
      fontWeight: "bold",
      maxWidth: 200,
      textAlign: "left",
      whiteSpace: "nowrap" 
    }}>
      <div style={{ fontWeight: "bold", marginBottom: 8 }}>{title}</div>
      {scale.map(item => (
        <div key={item.value} style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
          <div style={{
            width: 20,
            height: 20,
            background: item.color,
            marginRight: 8,
            borderRadius: 3
          }} />
          {item.value}
        </div>
      ))}
    </div>
  )
}

function LayerToggle({ activeLayer, setActiveLayer }) {
  return (
    <div style={{
      position: "absolute",
      top: 10,
      right: 10,
      zIndex: 1000,
      background: "white",
      padding: "8px",
      borderRadius: 8,
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      fontFamily: "sans-serif",
      fontSize: 13,
      display: "flex",
      gap: 8
    }}>
      <button
        onClick={() => setActiveLayer("lst")}
        style={{
          padding: "6px 12px",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          background: activeLayer === "lst" ? "#d6604d" : "#eee",
          color: activeLayer === "lst" ? "white" : "black",
          fontWeight: activeLayer === "lst" ? "bold" : "normal"
        }}>
        Temperature
      </button>
      <button
        onClick={() => setActiveLayer("ndvi")}
        style={{
          padding: "6px 12px",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          background: activeLayer === "ndvi" ? "#74add1" : "#eee",
          color: activeLayer === "ndvi" ? "white" : "black",
          fontWeight: activeLayer === "ndvi" ? "bold" : "normal"
        }}>
        Vegetation
      </button>
    </div>
  )
}

function StatsPanel({ activeLayer }) {
  const lstStats = {
    title: "Temperature Change (2002–2023)",
    findings: [
      { label: "Median increase", value: "+4.7°C" },
      { label: "Hottest areas increased by", value: "+8.2°C" },
      { label: "City-wide minimum increase", value: "+2.3°C" },
    ],
    note: "Ground surface temperature rose consistently across all of Orlando, with the greatest increases concentrated in areas of heavy development."
  }

  const ndviStats = {
    title: "Vegetation Change (2002–2023)",
    findings: [
      { label: "Median change", value: "+0.02" },
      { label: "Most affected areas lost", value: "-0.08" },
      { label: "Best preserved areas gained", value: "+0.10" },
    ],
    note: "While average vegetation remained stable, specific areas like wetlands and natural land cover saw significant losses replaced by impervious surfaces."
  }

  const stats = activeLayer === "lst" ? lstStats : ndviStats
  
  return (
    <div style={{
      position: "absolute",
      top: 80,
      left: 10,
      zIndex: 1000,
      background: "white",
      padding: "14px 16px",
      borderRadius: 8,
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      fontFamily: "sans-serif",
      fontSize: 13,
      maxWidth: 260,
      textAlign: "left"
    }}>
      <div style={{ fontWeight: "bold", marginBottom: 10, fontSize: 14 }}>
        {stats.title}
      </div>
      {stats.findings.map(f => (
        <div key={f.label} style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 6,
          gap: 12
        }}>
          <span style={{ color: "#555" }}>{f.label}</span>
          <span style={{ fontWeight: "bold" }}>{f.value}</span>
        </div>
      ))}
      <div style={{
        marginTop: 10,
        paddingTop: 10,
        borderTop: "1px solid #eee",
        color: "#666",
        fontSize: 12,
        lineHeight: 1.5
      }}>
        {stats.note}
      </div>
    </div>
  )
}

function CorrelationPanel({ isOpen, onClose }) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.3)",
            zIndex: 1500
          }}
        />
      )}

      {/* Panel */}
      <div style={{
        position: "absolute",
        bottom: 0,
        left: "50%",
        transform: isOpen ? "translateX(-50%) translateY(0)" : "translateX(-50%) translateY(100%)",
        transition: "transform 0.3s ease",
        zIndex: 2000,
        background: "white",
        borderRadius: "12px 12px 0 0",
        padding: "24px",
        width: "min(700px, 95vw)",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.2)",
        fontFamily: "sans-serif"
      }}>
        {/* Handle bar */}
        <div style={{
          width: 40,
          height: 4,
          background: "#ddd",
          borderRadius: 2,
          margin: "0 auto 16px"
        }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <div>
            <div style={{ fontWeight: "bold", fontSize: 15, marginBottom: 4 }}>
              Correlation Analysis: Vegetation vs Temperature Change
            </div>
            <div style={{ color: "#666", fontSize: 12 }}>
              337,894 pixels at 100m resolution
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "#eee",
              borderRadius: 6,
              padding: "4px 10px",
              cursor: "pointer",
              fontSize: 13
            }}>
            Close
          </button>
        </div>

        <img
          src="/correlation_scatter.png"
          alt="Correlation scatter plot"
          style={{ width: "100%", borderRadius: 8, marginBottom: 12 }}
        />

        <div style={{
          background: "#f8f8f8",
          borderRadius: 8,
          padding: "12px 14px",
          fontSize: 13,
          lineHeight: 1.6,
          color: "#444"
        }}>
          <strong>Finding:</strong> R² = 0.0013 across 337,894 pixels. The near-flat trend line
          indicates that local vegetation change is not a strong predictor of local temperature
          change at the pixel level. The entire city warmed by approximately 4–5°C regardless
          of whether individual pixels gained or lost vegetation, suggesting Orlando's urban
          heat island effect is driven by cumulative city-wide development density rather than
          localized vegetation loss.
        </div>
      </div>
    </>
  )
}

function App() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const lstLayerRef = useRef(null)
  const ndviLayerRef = useRef(null)
  const [activeLayer, setActiveLayer] = useState("lst")
  const [showCorrelation, setShowCorrelation] = useState(false)

  useEffect(() => {
    if (mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView([28.5383, -81.3792], 10)
    mapInstanceRef.current = map

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors"
    }).addTo(map)

    fetch("/data/LST_change_orlando.tif")
      .then(r => r.arrayBuffer())
      .then(buffer => parseGeoraster(buffer))
      .then(georaster => {
        lstLayerRef.current = new GeoRasterLayer({
          georaster,
          opacity: 0.7,
          pixelValuesToColorFn: value => {
            if (value === null || value === undefined || isNaN(value)) return null
            if (value < -5 || value > 20) return null
            if (value < 2) return "#2166ac"
            if (value < 4) return "#92c5de"
            if (value < 6) return "#f4a582"
            if (value < 8) return "#d6604d"
            return "#b2182b"
          },
          resolution: 256
        })
        lstLayerRef.current.addTo(map)
      })

    fetch("/data/NDVI_change_orlando.tif")
      .then(r => r.arrayBuffer())
      .then(buffer => parseGeoraster(buffer))
      .then(georaster => {
        ndviLayerRef.current = new GeoRasterLayer({
          georaster,
          opacity: 0.7,
          pixelValuesToColorFn: value => {
            if (value === null || value === undefined || isNaN(value)) return null
            if (value < -0.5 || value > 0.8) return null
            if (value < -0.06) return "#a50026"
            if (value < -0.02) return "#f46d43"
            if (value < 0.02) return "#ffffbf"
            if (value < 0.06) return "#74add1"
            return "#313695"
          },
          resolution: 256
        })
      })

  }, [])

  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (activeLayer === "lst") {
      if (ndviLayerRef.current) map.removeLayer(ndviLayerRef.current)
      if (lstLayerRef.current) {
        lstLayerRef.current.addTo(map)
        map.invalidateSize()
        lstLayerRef.current.redraw()
      }
    } else {
      if (lstLayerRef.current) map.removeLayer(lstLayerRef.current)
      if (ndviLayerRef.current) {
        ndviLayerRef.current.addTo(map)
        map.invalidateSize()
        ndviLayerRef.current.redraw()
      }
    }
  }, [activeLayer])

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: "rgba(255,255,255,0.92)",
        padding: "8px 16px",
        fontFamily: "sans-serif",
        fontSize: 15,
        fontWeight: "bold",
        color: "#333",
        boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
        textAlign: "center"
      }}>
        Orlando Urban Heat Island Detection (2002–2023)
      </div>
      <div style={{ width: "100%", height: "100%" }} ref={mapRef} />
      <Legend activeLayer={activeLayer} />
      <LayerToggle activeLayer={activeLayer} setActiveLayer={setActiveLayer} />
      <StatsPanel activeLayer={activeLayer} />

      <button
        onClick={() => setShowCorrelation(true)}
        style={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 1000,
          background: "white",
          border: "none",
          borderRadius: 8,
          padding: "8px 16px",
          fontSize: 13,
          fontWeight: "bold",
          cursor: "pointer",
          boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
          color: "#333"
        }}>
        View Correlation Analysis ↑
      </button>

      <CorrelationPanel
        isOpen={showCorrelation}
        onClose={() => setShowCorrelation(false)}
      />
    </div>
  )
}

export default App