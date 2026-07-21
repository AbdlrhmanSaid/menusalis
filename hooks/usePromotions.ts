import { useQuery } from "@tanstack/react-query";
import { Promotion } from "@/types/promotion";
import * as promotionService from "@/services/promotionService";

export const useActivePromotions = () => {
  return useQuery<Promotion[], Error>({
    queryKey: ["activePromotions"],
    queryFn: promotionService.getActivePromotions,
  });
};
