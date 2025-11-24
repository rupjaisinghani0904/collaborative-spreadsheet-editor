import WebSocket from "ws";
import { User } from "./user";

export interface ExtWebSocket extends WebSocket {
  isAlive: boolean;
  user?: User;
  sheetId?: string;
}

export interface Subscription {
  stream: string;
  asset: string;
}
