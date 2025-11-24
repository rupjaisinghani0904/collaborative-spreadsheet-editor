import { useAuth } from "./context/useAuth";

const styles = {
  container: {
    padding: "1rem",
    backgroundColor: "white",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    gap: "1.5rem",
    alignItems: "center",
    width: "500px",
    // marginBottom: "1rem",
  },
  text: {
    margin: 0,
    fontSize: "0.875rem",
    color: "#374151",
  },
  link: {
    color: "#3b82f6",
    textDecoration: "none",
    cursor: "pointer",
  },
};

export const Nav = () => {
  const { user, logout, isLoggedIn } = useAuth();

  return (
    <div style={styles.container}>
      {isLoggedIn() ? (
        <>
          <p style={styles.text}>{user?.username}</p>
          <p style={styles.text}>
            <a
              href=""
              onClick={(e) => {
                e.preventDefault();
                logout();
              }}
              style={styles.link}
            >
              logout
            </a>
          </p>
        </>
      ) : (
        <>
          <p style={styles.text}>
            <a href="/login" style={styles.link}>
              login
            </a>
          </p>
          <p style={styles.text}>
            <a href="/register" style={styles.link}>
              register
            </a>
          </p>
        </>
      )}
    </div>
  );
};
