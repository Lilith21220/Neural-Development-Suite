import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
export * from "./models/auth";

// --- MODELS ---

// Table for training data (examples)
export const trainingData = pgTable("training_data", {
  id: serial("id").primaryKey(),
  input: text("input").notNull(),   // e.g. "I am happy"
  output: text("output").notNull(), // e.g. "positive"
  createdAt: timestamp("created_at").defaultNow(),
});

// Table for integrations (external APIs to fetch data from)
export const integrations = pgTable("integrations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  description: text("description"),
  enabled: boolean("enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Table to store the trained model state (JSON)
export const models = pgTable("models", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  state: jsonb("state").notNull(), // JSON export of the trained network
  accuracy: text("accuracy"), // Optional: store training stats
  createdAt: timestamp("created_at").defaultNow(),
});


// --- SCHEMAS ---

export const insertTrainingDataSchema = createInsertSchema(trainingData).omit({ id: true, createdAt: true });
export const insertIntegrationSchema = createInsertSchema(integrations).omit({ id: true, createdAt: true });
export const insertModelSchema = createInsertSchema(models).omit({ id: true, createdAt: true });

// --- TYPES ---

export type TrainingData = typeof trainingData.$inferSelect;
export type InsertTrainingData = z.infer<typeof insertTrainingDataSchema>;

export type Integration = typeof integrations.$inferSelect;
export type InsertIntegration = z.infer<typeof insertIntegrationSchema>;

export type Model = typeof models.$inferSelect;
export type InsertModel = z.infer<typeof insertModelSchema>;

// Request types
export type CreateTrainingDataRequest = InsertTrainingData;
export type CreateIntegrationRequest = InsertIntegration;

// Response for running the net
export interface RunResponse {
  result: any; // The classification/prediction result
  source?: string; // Where the data came from (e.g., "manual input", "API: News Source")
}

// Response for training status
export interface TrainResponse {
  status: "success" | "error";
  iterations?: number;
  error?: number; // training error
  message?: string;
}
