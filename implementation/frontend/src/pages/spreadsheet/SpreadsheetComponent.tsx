import React, { useState, useEffect, useContext, useMemo } from "react";
import { WebSocketContext } from "./WebsocketContext";
import { Cell, SpreadsheetJSON } from "../../models/Spreadsheet";
import { colToLetter } from "../../utils";
import { UserSelection } from "../../models/User";

const styles = {
  container: {
    display: "inline-block",
    borderTop: "1px solid #e5e7eb",
    borderLeft: "1px solid #e5e7eb",
    backgroundColor: "#ffffff",
  },
  headerRow: {
    display: "flex",
  },
  cornerCell: {
    width: "48px",
    height: "32px",
    backgroundColor: "#f3f4f6",
    borderBottom: "1px solid #e5e7eb",
    borderRight: "1px solid #e5e7eb",
  },
  columnHeader: {
    minWidth: "96px",
    height: "32px",
    backgroundColor: "#f3f4f6",
    borderBottom: "1px solid #e5e7eb",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "500",
    padding: "0 8px",
  },
  gridBody: {
    display: "flex",
  },
  rowHeaderContainer: {
    display: "flex",
    flexDirection: "column" as "column",
  },
  rowHeader: {
    width: "48px",
    height: "32px",
    backgroundColor: "#f3f4f6",
    borderBottom: "1px solid #e5e7eb",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "500",
  },
  row: {
    display: "flex",
  },
  cell: {
    minWidth: "96px",
    height: "32px",
    borderBottom: "1px solid #e5e7eb",
    borderRight: "1px solid #e5e7eb",
    cursor: "pointer",
    overflow: "hidden",
    whiteSpace: "nowrap" as "nowrap",
    padding: "0 8px",
  },
  selectedCell: {
    minWidth: "96px",
    height: "32px",
    borderBottom: "1px solid #e5e7eb",
    borderRight: "1px solid #e5e7eb",
    cursor: "pointer",
    backgroundColor: "#eff6ff",
    outline: "2px solid #3b82f6",
    outlineOffset: "-2px",
    padding: "0 8px",
  },
  cellInput: {
    width: "100%",
    border: "none",
    padding: "0",
    margin: "0",
    backgroundColor: "transparent",
    outline: "none",
    fontFamily: "inherit",
    fontSize: "inherit",
  },
  cellInputContainer: {
    position: "relative" as "relative",
    width: "100%",
    height: "100%",
    overflow: "visible",
  },
  cellHover: {
    "&:hover": {
      backgroundColor: "#f9fafb",
    },
  },
  selectedIndicator: {
    marginTop: "16px",
    padding: "8px 16px",
    backgroundColor: "#f3f4f6",
    borderRadius: "4px",
  },
  collaboratorSection: {
    width: "500px",
    padding: "1rem",
    backgroundColor: "white",
    borderRadius: "0.5rem",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
    display: "flex",
    gap: "16px",
  },
  sectionTitle: {
    fontSize: "0.875rem",
    fontWeight: "600",
    color: "#374151",
  },
};

interface SpreadsheetProps {
  sheetId: string;
  connected: boolean;
}

const SpreadsheetComponent: React.FC<SpreadsheetProps> = ({
  sheetId,
  connected,
}) => {
  const ws = useContext(WebSocketContext);
  const [spreadsheet, setSpreadsheet] = useState<SpreadsheetJSON | null>(null);
  const [callback, setCallback] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [userSelections, setUserSelections] = useState<UserSelection[]>([]);

  // Calculate column widths based on content
  const columnWidths = useMemo(() => {
    if (!spreadsheet) return [];

    const widths: number[] = [];
    const minWidth = 96; // Minimum width in pixels
    const padding = 16; // Left + right padding
    const charWidth = 8; // Approximate width per character in pixels

    // Initialize with header widths
    spreadsheet.cells[0].forEach((_, colIndex) => {
      widths[colIndex] = colToLetter(colIndex).length * charWidth + padding;
    });

    // Check each cell in each column
    spreadsheet.cells.forEach((row) => {
      row.forEach((cell, colIndex) => {
        const contentWidth =
          (cell.display?.toString().length || 0) * charWidth + padding;
        widths[colIndex] = Math.max(widths[colIndex], contentWidth, minWidth);
      });
    });

    return widths;
  }, [spreadsheet]);

  const getColumnStyle = (colIndex: number, isHeader = false) => ({
    ...(isHeader ? styles.columnHeader : styles.cell),
    width: `${columnWidths[colIndex]}px`,
  });

  useEffect(() => {
    if (ws && connected) {
      setCallback(
        ws.setSpreadsheetCallback((spreadsheet: SpreadsheetJSON) => {
          setSpreadsheet(spreadsheet);
        })
      );
      ws.setCellSelectionCallback((newUser) => {
        if (newUser.sheetId !== sheetId) {
          return;
        }
        setUserSelections((prevUsers) => {
          const index = prevUsers.findIndex(
            (user) => user.user.username === newUser.user.username
          );
          if (index === -1) {
            return [...prevUsers, newUser];
          } else {
            return prevUsers.map((user) =>
              user.user.username === newUser.user.username ? newUser : user
            );
          }
        });
      });
    }
  }, [ws, sheetId, connected]);

  useEffect(() => {
    if (callback) {
      ws.getSpreadsheet(sheetId);
      setUserSelections([]);
    }
  }, [callback, sheetId, connected]);

  if (!spreadsheet) {
    return <div>Retrieving Spreadsheet {sheetId} ...</div>;
  }

  const handleCellClick = (row: number, col: number) => {
    setSelectedCell({ row, col });

    // Send the selection to other users
    if (connected) {
      ws.selectCell(sheetId, row, col); // Notify the server
    }
  };

  const handleCellChange = (row: number, col: number, value: string) => {
    setSpreadsheet((prev) => {
      if (prev) {
        // Create a deep copy of the spreadsheet
        const newCells = prev.cells.map((r) => [...r]);

        // Update the cell at the specified position
        newCells[row][col].data = value;

        return {
          selected: prev.selected,
          cells: newCells,
        };
      } else {
        return null;
      }
    });
  };

  const handleCellUpdate = (row: number, col: number, value: string) => {
    if (connected) {
      ws.updateCell(sheetId, row, col, value);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent,
    row: number,
    col: number,
    value: string
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCellUpdate(row, col, value);
      setSelectedCell(null); // Deselect the cell
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSelectedCell(null); // Deselect the cell
    }
  };

  const renderColumnHeaders = () => {
    const arr = Array.from(Array(spreadsheet.cells[0].length).keys());
    return arr.map((i) => (
      <div
        className="columnHeader"
        key={`col-${i}`}
        style={getColumnStyle(i, true)}
      >
        {colToLetter(i)}
      </div>
    ));
  };

  const renderHeaderRow = () => {
    return (
      <div className="headerRow" style={styles.headerRow}>
        <div className="cornerCell" style={styles.cornerCell}></div>
        {renderColumnHeaders()}
      </div>
    );
  };

  const renderRowHeaders = () => {
    const arr = Array.from(Array(spreadsheet.cells.length).keys());
    return arr.map((i) => (
      <div className="rowHeader" key={`row-${i}`} style={styles.rowHeader}>
        {i + 1}
      </div>
    ));
  };

  const lockedOutline = (color: string, colIndex: number) => ({
    ...getColumnStyle(colIndex),
    outline: `2px solid ${color}`,
    outlineOffset: "-2px",
    cursor: "not-allowed",
    pointerEvents: "none" as React.CSSProperties["pointerEvents"],
  });

  const renderCells = () => {
    return spreadsheet.cells.map((r, row) => (
      <div className="row" style={styles.row} key={`row-${row}`}>
        {r.map((cell: Cell, col) => {
          const isSelected =
            selectedCell?.row === row && selectedCell.col === col;
          const selectingUsers = userSelections.find(
            (selection) =>
              selection.row === row &&
              selection.col === col &&
              selection.sheetId === sheetId
          );
          const isLocked = selectingUsers;

          return (
            <div
              className="cell"
              key={`cell-${row}-${col}`}
              style={{
                ...(isSelected
                  ? { ...styles.selectedCell, width: `${columnWidths[col]}px` }
                  : getColumnStyle(col)),
                ...(isLocked ? lockedOutline(selectingUsers.color, col) : {}),
              }}
              onClick={() => handleCellClick(row, col)}
            >
              {isSelected ? (
                <div style={styles.cellInputContainer}>
                  <input
                    style={styles.cellInput}
                    value={cell.data}
                    onChange={(e) => handleCellChange(row, col, e.target.value)}
                    onBlur={(e) => handleCellUpdate(row, col, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, row, col, cell.data)}
                  />
                </div>
              ) : (
                cell.display
              )}
            </div>
          );
        })}
      </div>
    ));
  };

  const collaboratorColor = (color: string) => {
    return {
      fontSize: "0.875rem",
      fontWeight: "600",
      color,
    };
  };

  const renderCollaborators = () => {
    return (
      <div className="collaborators" style={styles.collaboratorSection}>
        <div style={styles.sectionTitle}>Collaborators:</div>
        {userSelections.map((selection) => (
          <div style={collaboratorColor(selection.color)}>
            • {selection.user.username}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="container" style={styles.container}>
      {renderCollaborators()}
      {renderHeaderRow()}
      <div className="gridBody" style={styles.gridBody}>
        <div className="rowHeaderContainer" style={styles.rowHeaderContainer}>
          {renderRowHeaders()}
        </div>
        <div>{renderCells()}</div>
      </div>
      {selectedCell && (
        <div style={styles.selectedIndicator}>
          Selected: {colToLetter(selectedCell.col)}
          {selectedCell.row + 1}
        </div>
      )}
    </div>
  );
};

export default SpreadsheetComponent;
