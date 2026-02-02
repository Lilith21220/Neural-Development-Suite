import { db } from "./db";
import {
  trainingData, integrations, models,
  type TrainingData, type InsertTrainingData,
  type Integration, type InsertIntegration,
  type Model, type InsertModel
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Training Data
  getTrainingData(): Promise<TrainingData[]>;
  createTrainingData(data: InsertTrainingData): Promise<TrainingData>;
  deleteTrainingData(id: number): Promise<void>;

  // Integrations
  getIntegrations(): Promise<Integration[]>;
  getIntegration(id: number): Promise<Integration | undefined>;
  createIntegration(data: InsertIntegration): Promise<Integration>;
  deleteIntegration(id: number): Promise<void>;

  // Models
  getLatestModel(): Promise<Model | undefined>;
  saveModel(data: InsertModel): Promise<Model>;
}

export class DatabaseStorage implements IStorage {
  // Training Data
  async getTrainingData(): Promise<TrainingData[]> {
    return await db.select().from(trainingData);
  }

  async createTrainingData(data: InsertTrainingData): Promise<TrainingData> {
    const [newItem] = await db.insert(trainingData).values(data).returning();
    return newItem;
  }

  async deleteTrainingData(id: number): Promise<void> {
    await db.delete(trainingData).where(eq(trainingData.id, id));
  }

  // Integrations
  async getIntegrations(): Promise<Integration[]> {
    return await db.select().from(integrations);
  }

  async getIntegration(id: number): Promise<Integration | undefined> {
    const [item] = await db.select().from(integrations).where(eq(integrations.id, id));
    return item;
  }

  async createIntegration(data: InsertIntegration): Promise<Integration> {
    const [newItem] = await db.insert(integrations).values(data).returning();
    return newItem;
  }

  async deleteIntegration(id: number): Promise<void> {
    await db.delete(integrations).where(eq(integrations.id, id));
  }

  // Models
  async getLatestModel(): Promise<Model | undefined> {
    const [model] = await db
      .select()
      .from(models)
      .orderBy(desc(models.createdAt))
      .limit(1);
    return model;
  }

  async saveModel(data: InsertModel): Promise<Model> {
    const [model] = await db.insert(models).values(data).returning();
    return model;
  }
}

export const storage = new DatabaseStorage();
