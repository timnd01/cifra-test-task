export interface PositionApiModel {
  id: number;
  name: string;
  latitude: number | string;
  longitude: number | string;
}

export interface Position {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface CreatePositionRequest {
  name: string;
  latitude: number;
  longitude: number;
}
