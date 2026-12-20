
import api from "./api";

export const registerVisitor = async (formData) => {
  const response = await api.post(
    "/visitors/register",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
