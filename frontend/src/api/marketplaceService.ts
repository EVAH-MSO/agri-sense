import { apiClient } from "./client";

export interface MarketplaceListingInput {
  title: string;
  crop_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  location: string;
  description?: string;
  contact_phone?: string;
  image_url?: string;
}

export interface MarketplaceListing {
  id: number;
  seller: number;
  seller_name: string;
  seller_phone?: string;
  title: string;
  crop_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  location: string;
  harvest_date?: string | null;
  description?: string | null;
  image_url?: string | null;
  contact_phone?: string | null;
  status: "Active" | "Sold" | "Closed";
  inquiries_count?: number;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

export interface MarketplaceListingParams {
  crop?: string;
  location?: string;
  status?: string;
  my_listings?: boolean;
}

export interface ListingInquiryInput {
  buyer_name: string;
  buyer_contact: string;
  message: string;
  offered_price?: number;
}

export const marketplaceService = {
  getListings: async (
    params?: MarketplaceListingParams,
  ): Promise<MarketplaceListing[]> => {
    const requestParams: Record<string, string> = {};

    if (params?.crop) requestParams.crop = params.crop;
    if (params?.location) requestParams.location = params.location;
    if (params?.status) requestParams.status = params.status;

    if (params?.my_listings === true) {
      requestParams.my_listings = "true";
    }

    const response = await apiClient.get("/marketplace/listings/", {
      params: requestParams,
    });

    return response.data;
  },

  createListing: async (data: MarketplaceListingInput) => {
    const response = await apiClient.post("/marketplace/listings/", data);

    return response.data;
  },

  updateListing: async (id: number, data: Partial<MarketplaceListingInput>) => {
    const response = await apiClient.patch(
      `/marketplace/listings/${id}/`,
      data,
    );

    return response.data;
  },

  deleteListing: async (id: number) => {
    const response = await apiClient.delete(`/marketplace/listings/${id}/`);

    return response.data;
  },

  inquire: async (id: number, inquiryData: ListingInquiryInput) => {
    const response = await apiClient.post(
      `/marketplace/listings/${id}/inquire/`,
      inquiryData,
    );

    return response.data;
  },
};
