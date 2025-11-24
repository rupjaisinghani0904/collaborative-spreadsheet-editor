export const colToLetter = (col: number): string => {
  return String.fromCharCode(65 + col);
};

export const generateRandomColor = () => {
  const colors = ["#2563eb", "#dc2626", "#7c3aed", "#0d9488", "#c026d3"];
  return colors[Math.floor(Math.random() * 6)];
};
