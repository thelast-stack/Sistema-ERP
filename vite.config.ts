import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import {createRequire} from 'module';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const VIRTUAL_GMAPS_ID = '\0virtual:react-google-maps-offline-fallback';

function hasGoogleMapsSdk(): boolean {
  try {
    const req = createRequire(import.meta.url);
    req.resolve('@vis.gl/react-google-maps');
    return true;
  } catch {
    return fs.existsSync(
      path.resolve(__dirname, 'node_modules', '@vis.gl', 'react-google-maps', 'package.json'),
    );
  }
}

function googleMapsOfflineFallbackPlugin(): Plugin {
  const sdkAvailable = hasGoogleMapsSdk();
  return {
    name: 'google-maps-offline-fallback',
    resolveId(id) {
      if (!sdkAvailable && id === '@vis.gl/react-google-maps') {
        return VIRTUAL_GMAPS_ID;
      }
      return null;
    },
    load(id) {
      if (id === VIRTUAL_GMAPS_ID) {
        return `
          import React from 'react';
          export const APIProvider = ({ children }) => React.createElement(React.Fragment, null, children);
          export const Map = () => null;
          Map.__IS_OFFLINE_FALLBACK__ = true;
          export const AdvancedMarker = () => null;
          export const Pin = () => null;
          export const InfoWindow = () => null;
        `;
      }
      return null;
    },
  };
}

function ignoreLocalDataReloadPlugin(): Plugin {
  return {
    name: 'ignore-local-data-reload',
    handleHotUpdate({file}) {
      const normalized = file.replace(/\\/g, '/');
      if (
        normalized.includes('/.data/') ||
        normalized.endsWith('wms_offline_db.json') ||
        normalized.endsWith('wms_offline_db.json.tmp')
      ) {
        return [];
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), googleMapsOfflineFallbackPlugin(), ignoreLocalDataReloadPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
      ],
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        'qrcode',
        'jspdf',
        'jspdf-autotable',
        'html-to-image',
      ],
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true; otherwise ignore local runtime DB files (.data/)
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {
              ignored: [
                '**/.data/**',
                '**/wms_offline_db.json*',
                /(^|[\\/])\.data([\\/]|$)/,
              ],
            },
    },
  };
});
