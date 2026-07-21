import api from "@/lib/axios";
import { Company } from "@/types/company";
import { Branch } from "@/types/branch";
import { Menu } from "@/types/menu";
import { Product } from "@/types/product";
import { Promotion } from "@/types/promotion";

type RawCompany = Omit<Company, 'logo'> & { logo?: { url?: string } | null };

function mapCompanyResponse(raw: RawCompany): Company {
  return {
    ...raw,
    logo: raw.logo?.url ?? null,
  };
}

export const getCompanies = async (): Promise<Company[]> => {
  const response = await api.get<RawCompany[]>("/companies");
  return response.data.map(mapCompanyResponse);
};

export const getCompanyBySlug = async (slug: string): Promise<Company> => {
  const companies = await getCompanies();
  const company = companies.find((c) => c.slug === slug);
  if (!company) throw new Error("Company not found");
  return company;
};

export const getBranchesByCompanySlug = async (slug: string): Promise<Branch[]> => {
  const response = await api.get<Branch[]>(`/branches/by-company/${slug}`);
  return response.data;
};

export const getBranchById = async (companySlug: string, branchId: string): Promise<Branch> => {
  const branches = await getBranchesByCompanySlug(companySlug);
  const branch = branches.find((b) => b._id === branchId);
  if (!branch) throw new Error("Branch not found");
  return branch;
};

export const getMenusByCompanySlug = async (slug: string): Promise<Menu[]> => {
  const response = await api.get<Menu[]>(`/menus/by-company/${slug}`);
  return response.data;
};

export const getProducts = async (menuId?: string): Promise<Product[]> => {
  const url = menuId ? `/products?menuId=${menuId}` : "/products";
  const response = await api.get<Product[]>(url);
  return response.data;
};

export const getActivePromotionsByCompany = async (companySlug: string): Promise<Promotion[]> => {
  const response = await api.get<Promotion[]>(`/promotions/company/${companySlug}/active`);
  return response.data;
};
