import axiosInstance from "./api";

export const getBeneficiaryCollections = async (status) => {
  const url = status ? `/beneficiary-collections?status=${status}` : "/beneficiary-collections";
  const response = await axiosInstance.get(url);
  return response.data.collections;
};
