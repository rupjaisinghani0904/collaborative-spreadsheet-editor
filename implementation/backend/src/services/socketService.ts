import { IncomingMessage } from "http";
import { parse } from "url";
import { verifyToken } from "./authService";
import internal from "stream";
import { WebSocketServer } from "ws";
import { ExtWebSocket } from "../models/socket";
import { CollaborativeEditor } from "../editor/editor";
import { SpreadsheetJSON } from "../models/spreadsheet";
import {
  AdjustMessage,
  CellSelectionMessage,
  IdsMessage,
  MessageMethod,
  SaveAsMessage,
  SpreadsheetMessage,
  UpdateMessage,
} from "../models/Messages";
import { UserProfile } from "../models/user";

/**
 * upgradeConnection
 *
 * Callback function called when our HTTP server receives a request to upgrade to a WebSocket connection.
 * Verifies clients JWT and sets the handler callback function.
 *
 * @param wss The WebSocketServer initialized in index.ts
 * @returns A callback function
 */
export function upgradeConnection(wss: WebSocketServer) {
  return (req: IncomingMessage, socket: internal.Duplex, head: Buffer) => {
    const { pathname, query } = parse(req.url!, true);
    const token = query.token as string;

    if (pathname === "/ws/upgraded" || pathname === "/ws/direct") {
      let decoded: { username: string; id: string } = null;

      if (token) {
        try {
          decoded = verifyToken(token);
        } catch (error) {
          console.error("WebSocket authentication error:", error);
          socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
          socket.destroy();
          return;
        }
      }

      wss.handleUpgrade(req, socket, head, (ws) => {
        handleWebSocketConnection(
          ws as ExtWebSocket,
          wss,
          CollaborativeEditor.instance,
          req,
          decoded
        );
      });
    } else {
      socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
      socket.destroy();
    }
  };
}

/**
 * handleWebSocketConnection
 *
 * Callback function which handles incoming messages from a client.
 * Makes changes to spreadsheets through the editor and responds to clients.
 *
 * @param ws The client's WebSocket connection
 * @param wss The WebSocket Server
 * @param editor The CollaborativeEditor
 * @param req Incoming messages
 * @param decoded The connection's corresponding user profile
 * @returns
 */
function handleWebSocketConnection(
  ws: ExtWebSocket,
  wss: WebSocketServer,
  editor: CollaborativeEditor,
  req: IncomingMessage,
  decoded: any = null
) {
  console.log("WebSocket connection established");

  if (decoded) {
    console.log("Authenticated user connected:", decoded);
    ws.user = decoded;
    editor.addUser({ username: decoded.username } as UserProfile);
  } else {
    console.log("Unauthenticated connection");
    return;
  }

  ws.isAlive = true;

  ws.on("pong", () => {
    ws.isAlive = true;
  });

  ws.on("message", (message: string) => {
    let spreadsheetJSON: SpreadsheetJSON;
    let sheetIds: string[];

    try {
      const validatedData = JSON.parse(message);
      switch (validatedData.method) {
        case MessageMethod.SHEET:
          let sheetMsg: SpreadsheetMessage = validatedData;
          console.log("SHEET MESSAGE: %s", validatedData);
          console.log("USER: %s", sheetMsg.user);
          ws.sheetId = sheetMsg.sheetId;
          try {
            spreadsheetJSON = editor.selectSheet(
              sheetMsg.user,
              sheetMsg.sheetId
            );
          } catch {
            sheetIds = editor.getSheetIds();
            broadcastSheetIds(wss, sheetIds);
          }
          ws.send(
            JSON.stringify({
              method: MessageMethod.SHEET,
              timestamp: String(Date.now()),
              spreadsheet: spreadsheetJSON,
            })
          );
          sheetIds = editor.getSheetIds();
          broadcastSheetIds(wss, sheetIds);
          break;
        case MessageMethod.ADJUST:
          let adjustMsg: AdjustMessage = validatedData;
          console.log("ADJUST MESSAGE: %s", adjustMsg);
          console.log("USER: %s", adjustMsg.user);
          console.log(editor.getSheetIds());
          spreadsheetJSON = editor.adjustSize(
            adjustMsg.sheetId,
            adjustMsg.adjustment,
            adjustMsg.axis,
            adjustMsg.index
          );
          broadcastUpdates(wss, adjustMsg.sheetId);
          break;
        case MessageMethod.UPDATE:
          let updateMsg: UpdateMessage = validatedData;
          console.log("UPDATE MESSAGE: %s", updateMsg);
          console.log("USER: %s", updateMsg.user);
          spreadsheetJSON = editor.updateCell(
            updateMsg.sheetId,
            updateMsg.cell,
            updateMsg.data
          );
          broadcastUpdates(wss, updateMsg.sheetId);
          break;
        case MessageMethod.SAVE:
          let saveMsg: SaveAsMessage = validatedData;
          console.log("SAVE MESSAGE: %s", saveMsg);
          console.log("USER: %s", saveMsg.user);
          sheetIds = editor.saveAs(saveMsg.sheetId, saveMsg.newId);
          spreadsheetJSON = editor.selectSheet(sheetMsg.user, sheetMsg.sheetId);
          ws.send(
            JSON.stringify({
              method: MessageMethod.SHEET,
              timestamp: String(Date.now()),
              spreadsheet: spreadsheetJSON,
            })
          );
          broadcastSheetIds(wss, sheetIds);
          break;
        case MessageMethod.CELL_SELECTION:
          let cellSelectionMsg: CellSelectionMessage = validatedData;
          console.log("CELL SELECTION MESSAGE:", cellSelectionMsg);
          console.log("USER: %s", cellSelectionMsg.user);
          broadcastCellSelections(wss, cellSelectionMsg);
          break;
        default:
          ws.send(JSON.stringify({ error: "Unsupported method" }));
          break;
      }
    } catch (error) {
      console.error("Error parsing message:", error);
      ws.send(JSON.stringify({ error: "Invalid message format" }));
    }
  });

  // Send initial data to the client
  ws.send(
    JSON.stringify({
      method: MessageMethod.WELCOME,
      message: "Connected to spreadsheet WebSocket server",
      user: ws.user.username,
      sheetIds: editor.getSheetIds(),
    })
  );
}

// Broadcast functions which send messages to multiple clients connected to our server
function broadcastUpdates(wss: WebSocketServer, sheetId: string) {
  wss.clients.forEach((ws) => {
    let ews = ws as ExtWebSocket;
    if (ews.isAlive && ews.sheetId == sheetId) {
      const editor = CollaborativeEditor.instance;
      const spreadsheetJSON = editor.selectSheet(ews.user, ews.sheetId);
      ews.send(
        JSON.stringify({
          method: MessageMethod.SHEET,
          timestamp: String(Date.now()),
          spreadsheet: spreadsheetJSON,
          message: "BROADCAST",
        })
      );
    }
  });
}

function broadcastSheetIds(wss: WebSocketServer, sheetIds: string[]) {
  wss.clients.forEach((ws) => {
    let ews = ws as ExtWebSocket;
    const message: IdsMessage = {
      method: MessageMethod.IDS,
      timestamp: String(Date.now()),
      sheetIds,
    };
    ews.send(JSON.stringify(message));
  });
}

function broadcastCellSelections(
  wss: WebSocketServer,
  cellSelectionMsg: CellSelectionMessage
) {
  wss.clients.forEach((client) => {
    let ews = client as ExtWebSocket;
    if (
      ews.isAlive &&
      ews.sheetId === cellSelectionMsg.sheetId &&
      ews.user.username !== cellSelectionMsg.user.username
    ) {
      ews.send(
        JSON.stringify({
          user: cellSelectionMsg.user,
          sheetId: cellSelectionMsg.sheetId,
          timestamp: String(Date.now()),
          method: MessageMethod.CELL_SELECTION,
          cell: cellSelectionMsg.cell,
        })
      );
    }
  });
}
