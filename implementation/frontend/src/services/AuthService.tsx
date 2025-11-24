import axios from "axios";
import { UserProfileToken } from "../models/User";

const api = "http://localhost:3001/";

export const loginAPI = async (username: string, password: string) => {
  console.log(username);
  try {
    const data = await axios.post<UserProfileToken>(api + "user/login", {
      username: username,
      password: password,
    });
    return data;
  } catch (error) {
    console.log(error);
  }
};

export const registerAPI = async (username: string, password: string) => {
  try {
    const data = await axios.post<UserProfileToken>(api + "user/register", {
      username: username,
      password: password,
    });
    return data;
  } catch (error) {
    console.log(error);
  }
};
