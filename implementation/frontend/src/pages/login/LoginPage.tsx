import * as Yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useAuth } from "../../context/useAuth";
import { useForm } from "react-hook-form";

const styles = {
  section: {
    width: "500px",
    marginTop: "2rem",
  },
  container: {
    padding: "2rem",
    backgroundColor: "white",
    borderRadius: "0.5rem",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: "600",
    color: "#111827",
    marginBottom: "1.5rem",
  },
  formGroup: {
    marginBottom: "1rem",
  },
  label: {
    display: "block",
    fontSize: "0.875rem",
    fontWeight: "500",
    color: "#374151",
    marginBottom: "0.5rem",
  },
  input: {
    width: "100%",
    height: "2.5rem",
    padding: "0 0.75rem",
    border: "1px solid #d1d5db",
    borderRadius: "0.375rem",
    fontSize: "0.875rem",
    marginBottom: "0.25rem",
  },
  error: {
    color: "#ef4444",
    fontSize: "0.75rem",
    marginTop: "0.25rem",
  },
  button: {
    width: "100%",
    height: "2.5rem",
    backgroundColor: "#3b82f6",
    color: "white",
    borderRadius: "0.375rem",
    border: "none",
    fontSize: "0.875rem",
    fontWeight: "500",
    cursor: "pointer",
    marginBottom: "1rem",
  },
  signInText: {
    fontSize: "0.875rem",
    color: "#374151",
    textAlign: "center" as const,
  },
  link: {
    color: "#3b82f6",
    textDecoration: "none",
  },
};

type LoginFormInputs = {
  username: string;
  password: string;
};

const validation = Yup.object().shape({
  username: Yup.string().required("Username is required"),
  password: Yup.string().required("Password is required"),
});

const LoginPage = () => {
  const { loginUser } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({ resolver: yupResolver(validation) });

  const handleLogin = (form: LoginFormInputs) => {
    loginUser(form.username, form.password);
  };
  return (
    <section style={styles.section}>
      <div style={styles.container}>
        <h1 style={styles.title}>Login to your account</h1>
        <form onSubmit={handleSubmit(handleLogin)}>
          <div style={styles.formGroup}>
            <label htmlFor="username" style={styles.label}>
              Username
            </label>
            <input
              type="text"
              id="username"
              placeholder="Username"
              style={styles.input}
              {...register("username")}
            />
            {errors.username && (
              <p style={styles.error}>{errors.username.message}</p>
            )}
          </div>
          <div style={styles.formGroup}>
            <label htmlFor="password" style={styles.label}>
              Password
            </label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              style={styles.input}
              {...register("password")}
            />
            {errors.password && (
              <p style={styles.error}>{errors.password.message}</p>
            )}
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <a href="#" style={{ ...styles.link, fontSize: "0.875rem" }}>
              Forgot password?
            </a>
          </div>
          <button type="submit" style={styles.button}>
            Sign in
          </button>
          <p style={styles.signInText}>
            Don't have an account yet?{" "}
            <a href="/register" style={styles.link}>
              Sign up
            </a>
          </p>
        </form>
      </div>
    </section>
    // <section>
    //   <div>
    //     <div>
    //       <div>
    //         <h1>Sign in to your account</h1>
    //         <form action="#" onSubmit={handleSubmit(handleLogin)}>
    //           <div>
    //             <label htmlFor="email">Username</label>
    //             <input
    //               type="text"
    //               id="username"
    //               placeholder="Username"
    //               {...register("username")}
    //             />
    //             {errors.username ? <p>{errors.username.message}</p> : ""}
    //           </div>
    //           <div>
    //             <label htmlFor="password">Password</label>
    //             <input
    //               type="password"
    //               id="password"
    //               placeholder="••••••••"
    //               {...register("password")}
    //             />
    //             {errors.password ? <p>{errors.password.message}</p> : ""}
    //           </div>
    //           <div>
    //             <a href="#">Forgot password?</a>
    //           </div>
    //           <button type="submit">Sign in</button>
    //           <p>
    //             Don’t have an account yet? <a href="/register">Sign up</a>
    //           </p>
    //         </form>
    //       </div>
    //     </div>
    //   </div>
    // </section>
  );
};

export default LoginPage;
