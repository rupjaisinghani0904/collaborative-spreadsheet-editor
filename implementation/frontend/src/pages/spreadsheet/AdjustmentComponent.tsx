import { useContext, useEffect, useState } from "react";
import { WebSocketContext } from "./WebsocketContext";
import { Adjustment, Axis } from "../../models/Messages";
import { colToLetter } from "../../utils";

const styles = {
  container: {
    width: "500px",
    padding: "1rem",
    backgroundColor: "white",
    borderRadius: "0.5rem",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },
  sectionsWrapper: {
    display: "flex",
    gap: "1rem",
  },
  section: {
    width: "220px",
  },
  sectionTitle: {
    fontSize: "0.875rem",
    fontWeight: "600",
    color: "#374151",
  },
  controlGroup: {
    display: "flex",
    flexDirection: "column" as "column",
    gap: "0.5rem",
  },
  control: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  addButton: {
    width: "2rem",
    height: "2rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3b82f6",
    color: "white",
    borderRadius: "0.375rem",
    border: "none",
    cursor: "pointer",
  },
  removeButton: {
    width: "2rem",
    height: "2rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ef4444",
    color: "white",
    borderRadius: "0.375rem",
    border: "none",
    cursor: "pointer",
  },
  select: {
    width: "80px",
    height: "2rem",
    padding: "0 0.5rem",
    border: "1px solid #d1d5db",
    borderRadius: "0.375rem",
    fontSize: "0.875rem",
    outline: "none",
  },
};

interface AdjustmentProps {
  sheetId: string;
  connected: boolean;
}

const AdjustmentComponent: React.FC<AdjustmentProps> = ({
  sheetId,
  connected,
}) => {
  const ws = useContext(WebSocketContext);
  const [rows, setRows] = useState(0);
  const [cols, setCols] = useState(0);
  const [addRowIndex, setAddRowIndex] = useState(0);
  const [remRowIndex, setRemRowIndex] = useState(0);
  const [addColIndex, setAddColIndex] = useState(0);
  const [remColIndex, setRemColIndex] = useState(0);

  useEffect(() => {
    if (ws && connected) {
      ws.setRowsCallback((rows: number) => setRows(rows));
      ws.setColsCallback((cols: number) => setCols(cols));
    }
  }, [ws, connected]);

  const handleAdjustment = (
    adjustment: Adjustment,
    axis: Axis,
    index: number
  ) => {
    if (ws && connected) {
      ws.adjustSize(
        sheetId,
        adjustment,
        axis,
        index //- (adjustment == Adjustment.ADD ? 0 : 1)
      );
    }
  };

  return (
    <div className="container" style={styles.container}>
      <div className="sectionsWrapper" style={styles.sectionsWrapper}>
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>ROWS</h3>
          <div style={styles.controlGroup}>
            <div style={styles.control}>
              <button
                onClick={() =>
                  handleAdjustment(Adjustment.ADD, Axis.ROW, addRowIndex)
                }
                style={styles.addButton}
              >
                +
              </button>
              <select
                value={addRowIndex}
                onChange={(e) => setAddRowIndex(parseInt(e.target.value))}
                style={styles.select}
              >
                {Array.from(Array(rows + 1).keys()).map((row) => (
                  <option key={row} value={row}>
                    {row}
                  </option>
                ))}
              </select>
            </div>
            <div style={styles.control}>
              <button
                onClick={() =>
                  handleAdjustment(Adjustment.REMOVE, Axis.ROW, remRowIndex)
                }
                style={styles.removeButton}
              >
                -
              </button>
              <select
                value={remRowIndex}
                onChange={(e) => setRemRowIndex(parseInt(e.target.value))}
                style={styles.select}
              >
                {Array.from(Array(rows).keys()).map((row) => (
                  <option key={row + 1} value={row}>
                    {row + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>COLS</h3>
          <div style={styles.controlGroup}>
            <div style={styles.control}>
              <button
                onClick={() =>
                  handleAdjustment(Adjustment.ADD, Axis.COL, addColIndex)
                }
                style={styles.addButton}
              >
                +
              </button>
              <select
                value={addColIndex}
                onChange={(e) => setAddColIndex(parseInt(e.target.value))}
                style={styles.select}
              >
                {Array.from(Array(cols + 1).keys()).map((col) => (
                  <option key={col} value={col}>
                    {colToLetter(col)}
                  </option>
                ))}
              </select>
            </div>
            <div style={styles.control}>
              <button
                onClick={() =>
                  handleAdjustment(Adjustment.REMOVE, Axis.COL, remColIndex)
                }
                style={styles.removeButton}
              >
                -
              </button>
              <select
                value={remColIndex}
                onChange={(e) => setRemColIndex(parseInt(e.target.value))}
                style={styles.select}
              >
                {Array.from(Array(cols).keys()).map((col) => (
                  <option key={col} value={col}>
                    {colToLetter(col)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdjustmentComponent;
