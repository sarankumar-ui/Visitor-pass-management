
import api from "./api";


export const createAppointment = async (data) => {
  const response = await api.post(
    "/appointments",
    data
  );

  return response.data;
};


export const getAppointments = async () => {
  const response = await api.get(
    "/appointments"
  );

  return response.data;
};


export const getMyInvitations = async () => {
  return getAppointments();
};


export const getPendingAppointments = async () => {
  const response = await api.get(
    "/appointments/pending"
  );

  return response.data;
};


export const getAppointmentDetails = async (id) => {
  const response = await api.get(
    `/appointments/${id}`
  );

  return response.data;
};


export const updateAppointmentStatus = async (
  id,
  status,
  rejectionReason = ""
) => {
  const response = await api.patch(
    `/appointments/${id}/status`,
    {
      status,
      rejectionReason,
    }
  );

  return response.data;
};
