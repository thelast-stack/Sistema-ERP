import React from 'react';
import { Vehicle } from '../../types';
import { FleetGpsDashboard } from '../FleetGpsDashboard';

interface GpsStationProps {
  vehicles: Vehicle[];
  onRefresh: () => void;
  onNavigateModule: (id: string) => void;
  showToast: (msg: string) => void;
}

/**
 * Estação Unificada de GPS & Telemetria (Angola — Corredores EN100 & EN230).
 * Consolida a monitorização em mapa Google Maps / Corredores SVG e sensores CAN-Bus
 * num único ecrã dentro do Pólo de Operações & Tráfego.
 */
export const GpsStation: React.FC<GpsStationProps> = ({
  onNavigateModule,
}) => {
  return (
    <FleetGpsDashboard
      onNavigateModule={onNavigateModule}
    />
  );
};
