import { Outlet } from "react-router";
import { UserProvider } from "./context/useAuth";
import { Nav } from "./Nav";
import { WebSocketProvider } from "./pages/spreadsheet/WebsocketContext";

function App() {
  return (
    <>
      <UserProvider>
        <WebSocketProvider>
          <Nav />
          <Outlet />
        </WebSocketProvider>
      </UserProvider>
    </>
  );
}

export default App;
