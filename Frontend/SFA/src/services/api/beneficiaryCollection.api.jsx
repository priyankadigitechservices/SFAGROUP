import axiosInstance from "./api";

export const getBeneficiaryCollections = async () => {
  const response = await axiosInstance.get("/beneficiary-collections");
  return response.data.collections;
};
