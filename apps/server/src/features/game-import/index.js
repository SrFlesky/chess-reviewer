import { createProviders } from './providers/index.js';
import { createGameImportRouter } from './gameImport.routes.js';
import { createGameImportService } from './gameImport.service.js';

/** Feature entry point: wires dependencies and exposes the router. */
export function createGameImportFeature({ http, cache }) {
  const service = createGameImportService({ providers: createProviders({ http, cache }) });
  return { router: createGameImportRouter({ service }), service };
}
