import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import GeoRasterLayer from "georaster-layer-for-leaflet"
import parseGeoraster from "georaster"

const colorScale = [
  { value: "< 2°C", color: "#2166ac" },
  { value: "2 - 4°C", color: "#92c5de" },
  { value: "4 - 6°C", color: "#f4a582" },
  { value: "6 - 8°C", color: "#d6604d" },
  { value: "> 8°C", color: "#b2182b" },
]

function Legend() {
  return (
    <div style={{
      position: "absolute",
      bottom: 30,
      right: 10,
      zIndex: 1000,
      background: "white",
      padding: "12px 16px",
      borderRadius: 8,
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      fontFamily: "sans-serif",
      fontSize: 13
    }}>
      <div style={{ fontWeight: "bold", marginBottom: 8 }}>
        Temperature Change (2002–2023)
      </div>
      {colorScale.map(item => (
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

function App() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)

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
        const layer = new GeoRasterLayer({
          georaster,
          opacity: 0.7,
          pixelValuesToColorFn: value => {
            if (value === null || value === undefined) return null
            if (value < 2) return "#2166ac"
            if (value < 4) return "#92c5de"
            if (value < 6) return "#f4a582"
            if (value < 8) return "#d6604d"
            return "#b2182b"
          },
          resolution: 256
        })
        layer.addTo(map)
      })

  }, [])

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <div style={{ width: "100%", height: "100%" }} ref={mapRef} />
      <Legend />
    </div>
  )
}

export default App