export interface Entity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed?: string;
  last_updated?: string;
  last_reported?: string;
}

/** The subset of Home Assistant's `hass` object the weather card reads. */
export interface Hass {
  states: Record<string, Entity>;
  themes?: { darkMode?: boolean };
  locale?: { language?: string };
  config?: { unit_system?: { temperature?: string } };
  connection?: { connected?: boolean };
  callService?: (domain: string, service: string, data?: Record<string, unknown>) => Promise<unknown>;
  callWS?: (message: Record<string, unknown>) => Promise<any>;
}
