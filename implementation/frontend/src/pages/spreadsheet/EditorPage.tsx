import React, { useState, useEffect, useContext } from "react";
import { WebSocketContext } from "./WebsocketContext";
import SpreadsheetComponent from "./SpreadsheetComponent";
import SheetSelector from "./SheetSelector";
import AdjustmentComponent from "./AdjustmentComponent";

const styles = {
  container: {
    width: "500px",
    padding: "2rem",
    backgroundColor: "white",
    borderRadius: "0.5rem",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
    marginTop: "2rem",
    textAlign: "center" as const,
  },
  message: {
    fontSize: "0.875rem",
    color: "#374151",
    marginBottom: "1rem",
  },
  button: {
    height: "2rem",
    padding: "0 1rem",
    backgroundColor: "#3b82f6",
    color: "white",
    borderRadius: "0.375rem",
    border: "none",
    fontSize: "0.875rem",
    fontWeight: "500",
    cursor: "pointer",
  },
};

const EditorPage = () => {
  const ws = useContext(WebSocketContext);
  const [isWsConnected, setIsWsConnected] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState("untitled");

  useEffect(() => {
    if (ws) {
      const handleOpen = () => {
        setIsWsConnected(true);
      };

      const handleClose = () => {
        setIsWsConnected(false);
      };

      // Check if already connected
      if (ws.isConnected()) {
        setIsWsConnected(true);
      } else {
        // If not connected, set up listeners for connection events
        ws.onOpen(handleOpen);
        ws.onClose(handleClose);
      }

      // Cleanup function
      return () => {
        ws.onOpen(handleOpen); // Remove the open listener
        ws.onClose(handleClose); // Remove the close listener
      };
    }
  }, [ws]);

  if (!isWsConnected) {
    return (
      <div style={styles.container}>
        <p style={styles.message}>Fetching spreadsheets...</p>
        <button onClick={() => window.location.reload()} style={styles.button}>
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="spreadsheet-page">
      <SheetSelector
        selectedSheet={selectedSheet}
        onSheetChange={setSelectedSheet}
      />
      <AdjustmentComponent sheetId={selectedSheet} connected={isWsConnected} />
      <SpreadsheetComponent sheetId={selectedSheet} connected={isWsConnected} />
    </div>
  );
};

export default EditorPage;
