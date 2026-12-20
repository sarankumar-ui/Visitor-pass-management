
import { useContext } from "react";
import { AuthContext } from "./UserAuthContext";

export const useAuth = () => {
  return useContext(AuthContext);
};