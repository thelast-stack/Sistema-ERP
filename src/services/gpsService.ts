/**
 * NEXXUS GpsService & Mock GPS Telemetry API Client
 * Simulates high-frequency IoT / OBD-II vehicle tracking data stream
 * (Latitude, Longitude, Speed, Ignition, Fuel Level, Consumption & Alerts)
 */

import { GpsTelemetryPoint, IgnitionStatus, TelemetryAlert } from '../types';
import { db } from './storage';

export interface RouteWaypoint {
  lat: number;
  lng: number;
  name: string;
  speedLimit: number;
}

// Corredores Rodoviários Pesados de Angola (EN100 Litoral Sul & EN230 Corredor Leste)
export const CORRIDOR_LUANDA_LOBITO: RouteWaypoint[] = [
  { lat: -8.8383, lng: 13.2344, name: 'Luanda — Porto & Base Viana', speedLimit: 60 },
  { lat: -9.6650, lng: 13.2580, name: 'Cabo Ledo (EN100)', speedLimit: 80 },
  { lat: -10.7280, lng: 13.7590, name: 'Porto Amboim', speedLimit: 80 },
  { lat: -11.2061, lng: 13.8437, name: 'Sumbe — Terminal EN100', speedLimit: 70 },
  { lat: -12.3598, lng: 13.5360, name: 'Lobito — Porto Comercial', speedLimit: 60 },
  { lat: -12.5763, lng: 13.4055, name: 'Benguela — Hub Logístico', speedLimit: 70 },
  { lat: -12.7761, lng: 15.7392, name: 'Huambo — Planalto Central', speedLimit: 80 },
  { lat: -14.9172, lng: 13.4925, name: 'Lubango — Terminal Sul', speedLimit: 70 },
];

export const CORRIDOR_LUANDA_SAURIMO: RouteWaypoint[] = [
  { lat: -8.9020, lng: 13.3740, name: 'Base Viana — Luanda (EN230)', speedLimit: 60 },
  { lat: -9.1100, lng: 13.7020, name: 'Catete / Icolo e Bengo', speedLimit: 80 },
  { lat: -9.6940, lng: 14.4220, name: 'Dondo — Nó EN230', speedLimit: 80 },
  { lat: -9.2978, lng: 14.9116, name: 'Ndalatando — Kwanza Norte', speedLimit: 70 },
  { lat: -9.4270, lng: 15.7410, name: 'Cacuso', speedLimit: 80 },
  { lat: -9.5402, lng: 16.3410, name: 'Malanje — Hub Leste', speedLimit: 70 },
  { lat: -9.5170, lng: 17.8230, name: 'Xá-Muteba', speedLimit: 80 },
  { lat: -9.6608, lng: 20.3916, name: 'Saurimo — Polo Mineiro Lunda Sul', speedLimit: 60 },
];

interface VehicleSimState {
  vehicleId: string;
  plate: string;
  route: RouteWaypoint[];
  currentIndex: number;
  progressBetween: number; // 0 to 1
  speedKmh: number;
  ignition: IgnitionStatus;
  fuelLevelPercent: number;
  instantConsumptionL100km: number;
  engineTempC: number;
  odometerKm: number;
  paused: boolean;
}

export class GpsService {
  private activeSimulations: Map<string, VehicleSimState> = new Map();
  private intervalId: any = null;
  private simulationMultiplier: number = 1.0;
  private isRunning: boolean = true;
  private telemetrySubscribers: Set<(point: GpsTelemetryPoint) => void> = new Set();
  private alertSubscribers: Set<(alert: TelemetryAlert) => void> = new Set();

  constructor() {
    this.initSimulatedFleet();
    this.startTelemetryHeartbeat();
  }

  private initSimulatedFleet() {
    // Viatura 1: Scania no Corredor Luanda -> Lobito -> Huambo (EN100)
    this.activeSimulations.set('veh-01', {
      vehicleId: 'veh-01',
      plate: '42-TX-89',
      route: CORRIDOR_LUANDA_LOBITO,
      currentIndex: 3, // Sumbe -> Lobito
      progressBetween: 0.35,
      speedKmh: 76,
      ignition: 'ON',
      fuelLevelPercent: 74,
      instantConsumptionL100km: 29.4,
      engineTempC: 88,
      odometerKm: 148200,
      paused: false,
    });

    // Viatura 2: Volvo no Corredor Luanda -> Malanje -> Saurimo (EN230)
    this.activeSimulations.set('veh-02', {
      vehicleId: 'veh-02',
      plate: '78-ZM-12',
      route: CORRIDOR_LUANDA_SAURIMO,
      currentIndex: 5, // Malanje -> Saurimo
      progressBetween: 0.45,
      speedKmh: 78,
      ignition: 'ON',
      fuelLevelPercent: 85,
      instantConsumptionL100km: 32.8,
      engineTempC: 91,
      odometerKm: 62400,
      paused: false,
    });

    // Viatura 3: Mercedes estacionado na Base Logística Viana (Luanda)
    this.activeSimulations.set('veh-03', {
      vehicleId: 'veh-03',
      plate: '19-AB-95',
      route: [CORRIDOR_LUANDA_LOBITO[0]],
      currentIndex: 0,
      progressBetween: 0,
      speedKmh: 0,
      ignition: 'OFF',
      fuelLevelPercent: 85,
      instantConsumptionL100km: 0.0,
      engineTempC: 24,
      odometerKm: 285300,
      paused: true,
    });

    // Viatura 4: Oficina Central CMMS Viana (Luanda)
    this.activeSimulations.set('veh-04', {
      vehicleId: 'veh-04',
      plate: 'LD-44-89-AX',
      route: [CORRIDOR_LUANDA_SAURIMO[0]],
      currentIndex: 0,
      progressBetween: 0,
      speedKmh: 0,
      ignition: 'OFF',
      fuelLevelPercent: 38,
      instantConsumptionL100km: 0.0,
      engineTempC: 26,
      odometerKm: 112000,
      paused: true,
    });
  }

  private startTelemetryHeartbeat() {
    if (this.intervalId) clearInterval(this.intervalId);

    // Heartbeat every 2.0 seconds (represents 1-minute telematic bursts)
    this.intervalId = setInterval(() => {
      if (!this.isRunning) return;
      this.tick();
    }, 2000);
  }

  private tick() {
    this.activeSimulations.forEach((sim) => {
      if (sim.paused || sim.route.length <= 1) return;

      const currentWp = sim.route[sim.currentIndex];
      const nextIndex = (sim.currentIndex + 1) % sim.route.length;
      const nextWp = sim.route[nextIndex];

      // Advance progress
      const step = (0.04 + Math.random() * 0.02) * this.simulationMultiplier;
      sim.progressBetween += step;

      if (sim.progressBetween >= 1) {
        sim.progressBetween = 0;
        sim.currentIndex = nextIndex;
      }

      // Interpolate coordinates
      const lat = currentWp.lat + (nextWp.lat - currentWp.lat) * sim.progressBetween;
      const lng = currentWp.lng + (nextWp.lng - currentWp.lng) * sim.progressBetween;

      // Realistic speed variation around road limit
      const targetSpeed = Math.min(90, currentWp.speedLimit * 0.85 + (Math.random() * 8 - 4));
      sim.speedKmh = Math.round(targetSpeed);

      // Instant consumption dynamics (accelerating increases consumption)
      sim.instantConsumptionL100km = Math.round((28.5 + (sim.speedKmh / 90) * 4.5 + Math.random() * 1.5) * 10) / 10;

      // Fuel level slow drop
      sim.fuelLevelPercent = Math.max(5, Math.round((sim.fuelLevelPercent - 0.04 * this.simulationMultiplier) * 10) / 10);

      // Slight odometer increase (~0.3 km per tick)
      sim.odometerKm = Math.round(sim.odometerKm + 0.3 * this.simulationMultiplier);

      // Engine temperature stability
      sim.engineTempC = Math.round(87 + Math.random() * 3);

      // Heading calculation (bearing)
      const dy = nextWp.lat - currentWp.lat;
      const dx = Math.cos((Math.PI / 180) * currentWp.lat) * (nextWp.lng - currentWp.lng);
      let angle = (Math.atan2(dx, dy) * 180) / Math.PI;
      if (angle < 0) angle += 360;
      const headingDeg = Math.round(angle);

      // Check alert conditions (e.g. overspeed)
      let activeAlert: string | undefined = undefined;
      if (sim.speedKmh > 92) {
        activeAlert = `Excesso de velocidade: ${sim.speedKmh} km/h (limite 80)`;
        this.emitAlert({
          id: `alt-${Date.now()}-${sim.vehicleId}`,
          vehicleId: sim.vehicleId,
          plate: sim.plate,
          severity: 'warning',
          title: 'Excesso de Velocidade',
          message: `${sim.plate} detetado a ${sim.speedKmh} km/h em ${currentWp.name}.`,
          timestamp: new Date().toLocaleTimeString('pt-AO'),
          lat,
          lng,
        });
      }

      const point: GpsTelemetryPoint = {
        vehicleId: sim.vehicleId,
        timestamp: new Date().toISOString(),
        latitude: Math.round(lat * 10000) / 10000,
        longitude: Math.round(lng * 10000) / 10000,
        speedKmh: sim.speedKmh,
        headingDeg,
        ignition: sim.ignition,
        fuelLevelPercent: sim.fuelLevelPercent,
        instantConsumptionL100km: sim.instantConsumptionL100km,
        engineTempC: sim.engineTempC,
        currentOdometerKm: sim.odometerKm,
        activeAlert,
      };

      // Save to database cache
      db.updateTelemetryPoint(point);

      // Broadcast to live UI subscribers
      this.telemetrySubscribers.forEach((cb) => cb(point));
    });
  }

  private emitAlert(alert: TelemetryAlert) {
    db.addTelemetryAlert(alert);
    this.alertSubscribers.forEach((cb) => cb(alert));
  }

  /* ---------------- PUBLIC API FOR UI ---------------- */

  public subscribeToTelemetry(callback: (point: GpsTelemetryPoint) => void): () => void {
    this.telemetrySubscribers.add(callback);
    return () => this.telemetrySubscribers.delete(callback);
  }

  public subscribeToAlerts(callback: (alert: TelemetryAlert) => void): () => void {
    this.alertSubscribers.add(callback);
    return () => this.alertSubscribers.delete(callback);
  }

  public setSimulationSpeed(multiplier: number) {
    this.simulationMultiplier = Math.max(0.5, Math.min(10.0, multiplier));
  }

  public getSimulationSpeed(): number {
    return this.simulationMultiplier;
  }

  public toggleSimulation(running?: boolean) {
    this.isRunning = running !== undefined ? running : !this.isRunning;
    return this.isRunning;
  }

  public isSimulationActive(): boolean {
    return this.isRunning;
  }

  public triggerSimulatedAnomaly(vehicleId: string, anomalyType: 'overspeed' | 'harsh_brake' | 'fuel_drop') {
    const sim = this.activeSimulations.get(vehicleId);
    if (!sim) return;

    const currentWp = sim.route[sim.currentIndex] || CORRIDOR_LUANDA_LOBITO[0];

    if (anomalyType === 'overspeed') {
      sim.speedKmh = 104;
      this.emitAlert({
        id: `alt-${Date.now()}`,
        vehicleId: sim.vehicleId,
        plate: sim.plate,
        severity: 'critical',
        title: 'Excesso Crítico de Velocidade',
        message: `${sim.plate} registou 104 km/h em descida com carga pesada.`,
        timestamp: new Date().toLocaleTimeString('pt-AO'),
        lat: currentWp.lat,
        lng: currentWp.lng,
      });
    } else if (anomalyType === 'harsh_brake') {
      sim.speedKmh = 15;
      this.emitAlert({
        id: `alt-${Date.now()}`,
        vehicleId: sim.vehicleId,
        plate: sim.plate,
        severity: 'warning',
        title: 'Desaceleração Brusca (-0.65g)',
        message: `${sim.plate} realizou travagem de emergência. Sistema ESP atuou.`,
        timestamp: new Date().toLocaleTimeString('pt-AO'),
        lat: currentWp.lat,
        lng: currentWp.lng,
      });
    } else if (anomalyType === 'fuel_drop') {
      sim.fuelLevelPercent = Math.max(10, sim.fuelLevelPercent - 15);
      this.emitAlert({
        id: `alt-${Date.now()}`,
        vehicleId: sim.vehicleId,
        plate: sim.plate,
        severity: 'critical',
        title: 'Variação Anómala de Combustível',
        message: `${sim.plate} detetou quebra de 15% no tanque em 2 minutos (possível fuga ou furto).`,
        timestamp: new Date().toLocaleTimeString('pt-AO'),
        lat: currentWp.lat,
        lng: currentWp.lng,
      });
    }
  }

  public async getLatestTelemetry(): Promise<Record<string, GpsTelemetryPoint>> {
    return db.getTelemetry();
  }
}

export const gpsService = new GpsService();
