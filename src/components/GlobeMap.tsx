import React, { useEffect, useRef } from 'react';
import Globe from 'globe.gl';

interface CountryData {
  properties: { NAME?: string; name?: string };
  geometry: any;
}

interface GlobeMapProps {
  selectedCountry: CountryData | null;
  setSelectedCountry: (country: CountryData | null) => void;
  setZoomedCountry: (country: CountryData | null) => void;
}

export const GlobeMap: React.FC<GlobeMapProps> = ({
  selectedCountry,
  setSelectedCountry,
  setZoomedCountry,
}) => {
  const globeEl = useRef<HTMLDivElement>(null);
  const globeInstance = useRef<any>(null);

  useEffect(() => {
    if (!globeEl.current) return;

    const globe = Globe()
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
      .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
      .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
      .width(window.innerWidth)
      .height(window.innerHeight)
      .showAtmosphere(true)
      .atmosphereColor('#4f46e5')
      .atmosphereAltitude(0.15);

    fetch('/src/assets/custom.geo.json')
      .then(res => res.json())
      .then(countries => {
        globe
          .polygonsData(countries.features)
          .polygonCapColor((d: CountryData) => {
            const isSelected =
              selectedCountry &&
              (selectedCountry.properties?.NAME === (d.properties?.NAME || d.properties?.name) ||
                selectedCountry.properties?.name === (d.properties?.NAME || d.properties?.name));
            return isSelected ? '#f59e0b' : '#10b981';
          })
          .polygonSideColor(() => 'rgba(16, 185, 129, 0.3)')
          .polygonStrokeColor(() => '#065f46')
          .polygonAltitude((d: CountryData) => {
            const isSelected =
              selectedCountry &&
              (selectedCountry.properties?.NAME === (d.properties?.NAME || d.properties?.name) ||
                selectedCountry.properties?.name === (d.properties?.NAME || d.properties?.name));
            return isSelected ? 0.06 : 0.01;
          })
          .polygonLabel(
            (d: CountryData) =>
              `<div style="
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 8px 12px;
                border-radius: 6px;
                font-family: system-ui, -apple-system, sans-serif;
                font-size: 14px;
                font-weight: 500;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
              ">
                ${d.properties?.NAME || d.properties?.name || 'Unknown'}
              </div>`
          )
          .onPolygonHover((polygon: CountryData | null) => {
            globeInstance.current.__hoveredPolygon = polygon;
            globe
              .polygonAltitude((d: CountryData) => {
                if (
                  (polygon && d === polygon) ||
                  (selectedCountry &&
                    (selectedCountry.properties?.NAME === (d.properties?.NAME || d.properties?.name) ||
                      selectedCountry.properties?.name === (d.properties?.NAME || d.properties?.name)))
                )
                  return 0.06;
                return 0.01;
              })
              .polygonCapColor((d: CountryData) => {
                if (
                  (polygon && d === polygon) ||
                  (selectedCountry &&
                    (selectedCountry.properties?.NAME === (d.properties?.NAME || d.properties?.name) ||
                      selectedCountry.properties?.name === (d.properties?.NAME || d.properties?.name)))
                ) {
                  return '#f59e0b';
                }
                return '#10b981';
              });
          })
          .onPolygonClick((polygon: CountryData) => {
            if (!polygon) return;
            setSelectedCountry(polygon);
            setZoomedCountry(polygon);
            // Don't zoom here, let the effect below handle it
          });

        // Vue globale initiale
        globe.pointOfView({ lat: 0, lng: 20, altitude: 2 });
      })
      .catch(err => console.error(err));

    globe(globeEl.current);
    globeInstance.current = globe;

    const handleResize = () => {
      if (globeInstance.current) {
        globeInstance.current.width(window.innerWidth).height(window.innerHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []); // <- only run once on mount

  // Add this effect to zoom when selectedCountry changes
  useEffect(() => {
    if (selectedCountry && globeInstance.current) {
      const coords = selectedCountry.geometry.coordinates[0][0];
      const lat = coords[1];
      const lng = coords[0];
      globeInstance.current.pointOfView({ lat, lng, altitude: 0.8 }, 1000);
    }
  }, [selectedCountry]);

  return <div ref={globeEl} className="absolute inset-0 top-0" />;
};
