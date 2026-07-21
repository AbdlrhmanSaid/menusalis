import { useQuery, useQueries } from "@tanstack/react-query";
import {
  getCompanies,
  getCompanyBySlug,
  getBranchesByCompanySlug,
  getBranchById,
  getMenusByCompanySlug,
  getProducts,
  getActivePromotionsByCompany,
} from "../services/publicService";
import { Menu } from "@/types/menu";

export const useCompanies = () => {
  return useQuery({
    queryKey: ["public-companies"],
    queryFn: getCompanies,
  });
};

export const useCompany = (slug: string) => {
  return useQuery({
    queryKey: ["public-company", slug],
    queryFn: () => getCompanyBySlug(slug),
    enabled: !!slug,
  });
};

export const useBranches = (companySlug: string) => {
  return useQuery({
    queryKey: ["public-branches", companySlug],
    queryFn: () => getBranchesByCompanySlug(companySlug),
    enabled: !!companySlug,
  });
};

export const useBranch = (companySlug: string, branchId: string) => {
  return useQuery({
    queryKey: ["public-branch", companySlug, branchId],
    queryFn: () => getBranchById(companySlug, branchId),
    enabled: !!companySlug && !!branchId,
  });
};

export const useMenus = (companySlug: string) => {
  return useQuery({
    queryKey: ["public-menus", companySlug],
    queryFn: () => getMenusByCompanySlug(companySlug),
    enabled: !!companySlug,
  });
};

export const useProducts = (menuId?: string) => {
  return useQuery({
    queryKey: ["public-products", menuId],
    queryFn: () => getProducts(menuId),
    enabled: !!menuId,
  });
};

export const useAllMenusProducts = (menus: Menu[]) => {
  return useQueries({
    queries: menus.map((menu) => ({
      queryKey: ["public-products", menu._id],
      queryFn: () => getProducts(menu._id),
      enabled: !!menu._id,
    })),
  });
};

export const useActivePromotions = (companySlug: string) => {
  return useQuery({
    queryKey: ["public-promotions", companySlug],
    queryFn: () => getActivePromotionsByCompany(companySlug),
    enabled: !!companySlug,
  });
};
