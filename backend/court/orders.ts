import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { courtDB } from "./db";
import type { CaseOrder } from "./types";

interface GetOrdersRequest {
  caseId: number;
  page?: Query<number>;
  limit?: Query<number>;
}

interface GetOrdersResponse {
  orders: CaseOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Retrieves orders for a specific case with pagination
export const getOrders = api<GetOrdersRequest, GetOrdersResponse>(
  { expose: true, method: "GET", path: "/court/cases/:caseId/orders" },
  async (req) => {
    const { caseId, page = 1, limit = 10 } = req;

    if (caseId <= 0) {
      throw APIError.invalidArgument("Invalid case ID");
    }

    if (page < 1 || limit < 1 || limit > 100) {
      throw APIError.invalidArgument("Invalid pagination parameters");
    }

    try {
      // Get total count
      const countResult = await courtDB.queryRow<{ count: number }>`
        SELECT COUNT(*) as count FROM case_orders WHERE case_id = ${caseId}
      `;
      const total = countResult?.count || 0;

      // Calculate pagination
      const offset = (page - 1) * limit;
      const totalPages = Math.ceil(total / limit);

      // Get orders with pagination
      const orders = await courtDB.queryAll<{
        id: number;
        case_id: number;
        order_date: string | null;
        order_title: string | null;
        pdf_url: string | null;
        pdf_filename: string | null;
        created_at: string;
      }>`
        SELECT * FROM case_orders 
        WHERE case_id = ${caseId}
        ORDER BY order_date DESC, created_at DESC
        LIMIT ${limit} OFFSET ${offset}
      `;

      return {
        orders: orders.map(order => ({
          id: order.id,
          caseId: order.case_id,
          orderDate: order.order_date || undefined,
          orderTitle: order.order_title || undefined,
          pdfUrl: order.pdf_url || undefined,
          pdfFilename: order.pdf_filename || undefined,
          createdAt: order.created_at
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      };

    } catch (error) {
      console.error("Error fetching orders:", error);
      throw APIError.internal("Failed to fetch case orders");
    }
  }
);
