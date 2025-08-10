import { api } from "encore.dev/api";
import { courtDB } from "./db";

interface HealthResponse {
  status: "healthy" | "unhealthy";
  timestamp: string;
  version: string;
  database: {
    connected: boolean;
    responseTime?: number;
  };
  services: {
    scraper: boolean;
  };
}

// Health check endpoint for monitoring and deployment
export const health = api<void, HealthResponse>(
  { expose: true, method: "GET", path: "/health" },
  async () => {
    const timestamp = new Date().toISOString();
    let dbConnected = false;
    let dbResponseTime: number | undefined;

    try {
      const start = Date.now();
      await courtDB.queryRow`SELECT 1 as test`;
      dbResponseTime = Date.now() - start;
      dbConnected = true;
    } catch (error) {
      console.error("Database health check failed:", error);
    }

    // Test scraper service (simplified check)
    let scraperHealthy = true;
    try {
      // This is a basic check - in production you might want to test actual scraping
      const testUrl = "https://delhihighcourt.nic.in";
      const response = await fetch(testUrl, { 
        method: "HEAD",
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      scraperHealthy = response.ok;
    } catch (error) {
      scraperHealthy = false;
    }

    const isHealthy = dbConnected && scraperHealthy;

    return {
      status: isHealthy ? "healthy" : "unhealthy",
      timestamp,
      version: process.env.APP_VERSION || "1.0.0",
      database: {
        connected: dbConnected,
        responseTime: dbResponseTime
      },
      services: {
        scraper: scraperHealthy
      }
    };
  }
);
