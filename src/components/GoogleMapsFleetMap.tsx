import React, { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { Vehicle, GpsTelemetryPoint } from '../types';
import { Navigation, WifiOff } from 'lucide-react';

interface GoogleMapsFleetMapProps {
  vehicles: Vehicle[];
  telemetryMap: Record<string, GpsTelemetryPoint>;
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  onSwitchToOfflineMap?: () => void;
}

export const GoogleMapsFleetMap: React.FC<GoogleMapsFleetMapProps> = ({
  vehicles,
  telemetryMap,
  selectedVehicleId,
  onSelectVehicle,
  onSwitchToOfflineMap,
}) => {
  const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';
  const isSdkMissing = Boolean((Map as any)?.__IS_OFFLINE_FALLBACK__);
  const [infoWindowVehicleId, setInfoWindowVehicleId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  const selectedTele = selectedVehicle ? telemetryMap[selectedVehicle.id] : undefined;

  const defaultCenter =
    selectedTele && selectedTele.latitude < 0
      ? { lat: selectedTele.latitude, lng: selectedTele.longitude }
      : { lat: -11.2027, lng: 15.8739 }; // Centro Geográfico de Angola (Rede Nacional)

  if (isSdkMissing || !isOnline || !apiKey) {
    return (
      <div className="flex h-[480px] w-full flex-col items-center justify-center rounded-xl border border-amber-500/40 bg-[#12151B] p-6 text-center text-slate-300">
        {!isOnline ? (
          <WifiOff className="h-10 w-10 text-amber-400 mb-2" />
        ) : (
          <Navigation className="h-10 w-10 text-amber-400 mb-2 animate-bounce" />
        )}
        <h4 className="text-base font-bold text-white">
          {!isOnline
            ? 'Modo Offline Detetado — Google Maps Indisponível'
            : isSdkMissing
            ? 'Pacote Google Maps Não Instalado Localmente'
            : 'Chave da API Google Maps Não Configurada'}
        </h4>
        <p className="mt-1 max-w-md text-xs text-slate-400">
          {!isOnline
            ? 'O Google Maps requer ligação à internet. Utilize o mapa vetorial Corredores SVG para monitorização 100% offline.'
            : isSdkMissing
            ? 'Execute "npm install" quando estiver online para instalar @vis.gl/react-google-maps, ou utilize o mapa vetorial offline.'
            : 'Configure VITE_GOOGLE_MAPS_API_KEY no ficheiro .env para ativar o Google Maps, ou utilize o mapa vetorial Corredores SVG.'}
        </p>
        {onSwitchToOfflineMap && (
          <button
            type="button"
            onClick={onSwitchToOfflineMap}
            className="mt-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-mono font-bold transition cursor-pointer"
          >
            Usar Mapa Offline (Corredores SVG)
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-[#222731] shadow-lg">
      <APIProvider apiKey={apiKey}>
        <Map
          mapId="DEMO_MAP_ID"
          defaultCenter={defaultCenter}
          defaultZoom={6}
          gestureHandling="greedy"
          disableRotations={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {vehicles.map((veh) => {
            const tele = telemetryMap[veh.id];
            if (!tele) return null;
            const isSelected = veh.id === selectedVehicleId;

            return (
              <React.Fragment key={`gmp-marker-${veh.id}`}>
                <AdvancedMarker
                  position={{ lat: tele.latitude, lng: tele.longitude }}
                  onClick={() => {
                    onSelectVehicle(veh.id);
                    setInfoWindowVehicleId(veh.id);
                  }}
                  title={`${veh.plate} — ${veh.model} (${tele.speedKmh} km/h)`}
                >
                  <Pin
                    background={isSelected ? '#E2711D' : '#10B981'}
                    glyphColor={'#FFFFFF'}
                    borderColor={'#0B1119'}
                    scale={isSelected ? 1.2 : 1.0}
                  />
                </AdvancedMarker>

                {infoWindowVehicleId === veh.id && (
                  <InfoWindow
                    position={{ lat: tele.latitude, lng: tele.longitude }}
                    onCloseClick={() => setInfoWindowVehicleId(null)}
                  >
                    <div className="p-2 text-slate-900 font-sans text-xs min-w-[200px]">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-1 mb-1.5">
                        <span className="font-mono font-black text-sm">{veh.plate}</span>
                        <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[10px] font-bold">
                          {tele.speedKmh} km/h
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium mb-1">{veh.model}</p>
                      <div className="space-y-0.5 text-[10.5px] font-mono text-slate-700">
                        <div>Ignição: {tele.ignition}</div>
                        <div>Combustível: {tele.fuelLevelPercent.toFixed(1)}%</div>
                        <div>Consumo: {tele.instantConsumptionL100km} L/100km</div>
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </React.Fragment>
            );
          })}
        </Map>
      </APIProvider>

      {/* Floating Badge */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-lg border border-[#222731] bg-[#0B1119]/90 px-3 py-1.5 font-mono text-xs text-white backdrop-blur-sm">
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
        <span>Google Maps Platform · Live Telemetry</span>
      </div>
    </div>
  );
};
