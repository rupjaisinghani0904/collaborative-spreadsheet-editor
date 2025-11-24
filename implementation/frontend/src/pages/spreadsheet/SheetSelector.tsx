import React, { useContext, useEffect, useState } from "react";
import { WebSocketContext } from "./WebsocketContext";

const styles = {
  container: {
    width: "500px",
    padding: "1rem",
    backgroundColor: "white",
    borderRadius: "0.5rem",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },
  topSection: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "1rem",
    alignItems: "center",
  },
  select: {
    width: "350px", // Matched with input width
    height: "2rem",
    padding: "0 0.5rem",
    border: "1px solid #d1d5db",
    borderRadius: "0.375rem",
    fontSize: "0.875rem",
  },
  button: {
    height: "2rem",
    padding: "0 1rem",
    backgroundColor: "#3b82f6",
    color: "white",
    borderRadius: "0.375rem",
    border: "none",
    cursor: "pointer",
    fontSize: "0.875rem",
    minWidth: "100px", // Added min-width for consistent button size
  },
  disabledButton: {
    backgroundColor: "#9ca3af",
    cursor: "not-allowed",
  },
  input: {
    height: "2rem",
    padding: "0 0.5rem",
    border: "1px solid #d1d5db",
    borderRadius: "0.375rem",
    fontSize: "0.875rem",
    marginRight: "0.5rem",
    width: "333px",
  },
  saveAsContainer: {
    display: "flex",
    alignItems: "center",
  },
};

interface SheetSelectorProps {
  selectedSheet: string;
  onSheetChange: (asset: string) => void;
}

const SheetSelector: React.FC<SheetSelectorProps> = ({
  selectedSheet,
  onSheetChange,
}) => {
  const ws = useContext(WebSocketContext);
  const [sheets, setSheets] = useState(["untitled"]);
  const [saveId, setSaveId] = useState("");

  useEffect(() => {
    if (ws.isConnected()) {
      ws.setSelectCallback(setSheets);
    }
  }, [ws]);

  const saveSheet = () => {
    ws.saveSheetAs(selectedSheet, selectedSheet);
  };

  const saveSheetAs = () => {
    ws.saveSheetAs(saveId, selectedSheet);
  };

  return (
    <div style={styles.container}>
      <div style={styles.topSection}>
        <select
          value={selectedSheet}
          onChange={(e) => onSheetChange(e.target.value)}
          style={styles.select}
        >
          {sheets.map((sheet) => (
            <option key={sheet} value={sheet}>
              {sheet}
            </option>
          ))}
        </select>
        <button
          onClick={saveSheet}
          disabled={selectedSheet === "untitled"}
          style={{
            ...styles.button,
            ...(selectedSheet === "untitled" && styles.disabledButton),
          }}
        >
          SAVE
        </button>
      </div>
      <div style={styles.saveAsContainer}>
        <input
          value={saveId}
          onChange={(e) => setSaveId(e.target.value)}
          style={styles.input}
          placeholder="Enter sheet name"
        />
        <button
          onClick={saveSheetAs}
          disabled={saveId === ""}
          style={{
            ...styles.button,
            ...(saveId === "" && styles.disabledButton),
          }}
        >
          SAVE AS
        </button>
      </div>
    </div>
  );
};

export default SheetSelector;
