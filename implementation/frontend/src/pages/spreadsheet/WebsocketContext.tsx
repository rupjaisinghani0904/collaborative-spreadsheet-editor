import React, { createContext, useEffect, useState } from "react";
import { WebSocketService, wsService } from "../../services/SocketService";
import { Props } from "../../models/Props";

export const WebSocketContext = createContext<WebSocketService>(
  {} as WebSocketService
);

export function WebSocketProvider({ children }: Props) {
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    wsService.onOpen(() => setWsConnected(true));
    wsService.onClose(() => setWsConnected(false));

    let token = localStorage.getItem("token");
    if (token && !wsService.isConnected()) {
      wsService.setToken(token);
      wsService.connect(`ws://localhost:3001/ws/upgraded`);
    }

    return () => {
      wsService.disconnect();
    };
  }, []);

  return (
    <WebSocketContext.Provider value={wsService}>
      {children}
    </WebSocketContext.Provider>
  );
}
