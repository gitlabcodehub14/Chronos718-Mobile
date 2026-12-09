export interface ProjectFile {
  path: string;
  name: string;
  directory: string;
  language: string;
  content: string;
  description: string;
  badge?: string;
}

export interface OpenRS2Cache {
  id: number;
  scope: string;
  game: string;
  environment: string;
  language: string;
  builds: Array<{ major: number; minor: number }>;
  timestamp: string;
  valid_keys: number;
  total_keys: number;
  disk: boolean;
  notes?: string;
}

export interface RegionXTEA {
  regionId: number;
  rx: number;
  ry: number;
  centerX: number;
  centerY: number;
  name: string;
  keys: [number, number, number, number];
}

export interface RebrandingSettings {
  serverName: string;
  applicationId: string;
  serverHost: string;
  serverPort: number;
  cacheDirName: string;
  hdMode: boolean;
  customItemId: number;
  customItemName: string;
  customModelId: number;
  goldValue: number;
}
