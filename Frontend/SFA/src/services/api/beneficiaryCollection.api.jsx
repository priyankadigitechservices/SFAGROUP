import axiosInstance from "./api";

export const getBeneficiaryCollections = async (status) => {
  const url = status ? `/beneficiary-collections?status=${status}` : "/beneficiary-collections";
  const response = await axiosInstance.get(url);
  return response.data.collections;
};
export const getGlobalCollections = async (status) => {
  const url = status ? `/global-collections?status=${status}` : "/global-collections";
  const response = await axiosInstance.get(url);
  return response.data.collections;
};
