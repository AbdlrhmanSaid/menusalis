import api from "@/lib/axios";
import { Promotion } from "@/types/promotion";

export const getActivePromotions = async (): Promise<Promotion[]> => {
  const response = await api.get<Promotion[]>("/promotions/active");
  return response.data;
};
