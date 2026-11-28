import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ParkingSpace } from '../../types';
import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';

interface SpaceMapProps {
  spaces: ParkingSpace[];
  selectedSpaceId?: string | null;
  onSelectSpace?: (space: ParkingSpace) => void;
  center?: [number, number];
  zoom?: number;
}

// Custom Leaflet DivIcon for price badges
const createPriceIcon = (price: number, isSelected: boolean) => {
  return L.divIcon({
    className: 'custom-map-icon',
    html: `
      <div style="
        background: ${isSelected ? '#1DAA75' : '#101B2D'};
        color: #FFFFFF;
        padding: 5px 10px;
        border-radius: 9999px;
        font-weight: 800;
        font-size: 12px;
        font-family: system-ui, sans-serif;
        box-shadow: 0 4px 12px rgba(16, 27, 45, 0.35);
        border: 2px solid #FFFFFF;
        white-space: nowrap;
        transform: translate(-50%, -50%);
        cursor: pointer;
        transition: transform 0.2s ease;
      ">
        Rs. ${price}
      </div>
    `,
    iconSize: [60, 26],
    iconAnchor: [30, 13],
  });
};

// Map auto-fit bounds controller
const MapBoundsController: React.FC<{ spaces: ParkingSpace[] }> = ({ spaces }) => {
  const map = useMap();

  useEffect(() => {
    if (spaces.length === 1) {
      map.flyTo([spaces[0].latitude, spaces[0].longitude], 14, { duration: 0.8 });
    } else if (spaces.length > 1) {
      const bounds = L.latLngBounds(spaces.map(s => [s.latitude, s.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [spaces, map]);

  return null;
};

export const SpaceMap: React.FC<SpaceMapProps> = ({ 
  spaces, 
  selectedSpaceId, 
  onSelectSpace,
  center = [31.5204, 74.3587], // Default Central Hub
  zoom = 11 
}) => {
  return (
    <div className="w-full h-full min-h-[400px] relative rounded-3xl overflow-hidden shadow-card border border-slate-200">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="w-full h-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBoundsController spaces={spaces} />

        {spaces.map((space) => {
          const isSelected = space.id === selectedSpaceId;
          const icon = createPriceIcon(space.hourlyRate, isSelected);

          return (
            <Marker
              key={space.id}
              position={[space.latitude, space.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => {
                  if (onSelectSpace) onSelectSpace(space);
                },
              }}
            >
              <Popup className="custom-popup" closeButton={false}>
                <div className="w-56 p-1">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-2">
                    <img 
                      src={space.photos[0]} 
                      alt={space.title} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 bg-parkbnb-navy/90 backdrop-blur-sm px-2 py-0.5 rounded text-[11px] font-bold text-white">
                      Rs. {space.hourlyRate}/hr
                    </div>
                  </div>

                  <h4 className="font-bold text-xs text-parkbnb-navy line-clamp-1 mb-1">
                    {space.title}
                  </h4>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
                    <div className="flex items-center gap-1 text-slate-700 font-semibold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{space.averageRating.toFixed(2)}</span>
                    </div>
                    <span>{space.spaceType.replace('_', ' ')}</span>
                  </div>

                  <Link
                    to={`/spaces/${space.id}`}
                    className="block w-full py-1.5 text-center rounded-lg bg-parkbnb-emerald text-white text-xs font-bold hover:bg-emerald-600 transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
