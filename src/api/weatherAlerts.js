import axios from "axios";

const API_URL = "http://localhost:5000/api/weather-alerts"; // backend URL

export const getAlerts = () => axios.get(API_URL);
export const getAlertById = (id) => axios.get(`${API_URL}/${id}`);
export const createAlert = (data) => axios.post(API_URL, data);
export const updateAlert = (id, data) => axios.put(`${API_URL}/${id}`, data);
export const deleteAlert = (id) => axios.delete(`${API_URL}/${id}`);
