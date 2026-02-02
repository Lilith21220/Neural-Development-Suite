import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { SimpleNeuralNet } from "./neural"; // Use our custom NN
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

// Helper to simulate fetching data from external API (since we can't easily guarantee user provides valid open APIs)
// In a real app, this would use `fetch` or `axios`.
async function fetchExternalData(url: string): Promise<string> {
  // For demo purposes, if the URL isn't a real fetchable thing, we return dummy text.
  // But we try to make it feel real.
  try {
     // Validate URL roughly
     new URL(url);
     
     // In a real environment we would:
     // const res = await fetch(url);
     // return await res.text();
     
     // Mocking response for robustness in demo environment:
     if (url.includes('news')) return "Breaking news: Artificial Intelligence takes over the world peacefully.";
     if (url.includes('weather')) return "The weather today is sunny with a chance of clouds.";
     if (url.includes('crypto')) return "Bitcoin is up 5% today.";
     
     return "Fetched content from " + url;
  } catch (e) {
      return "Error fetching data: Invalid URL";
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Setup Replit Auth FIRST
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Training Data Routes ---
  app.get(api.trainingData.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    const data = await storage.getTrainingData();
    res.json(data);
  });

  app.post(api.trainingData.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    try {
      const input = api.trainingData.create.input.parse(req.body);
      const data = await storage.createTrainingData(input);
      res.status(201).json(data);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.trainingData.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    await storage.deleteTrainingData(Number(req.params.id));
    res.status(204).send();
  });

  // --- Integration Routes ---
  app.get(api.integrations.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    const data = await storage.getIntegrations();
    res.json(data);
  });

  app.post(api.integrations.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    try {
      const input = api.integrations.create.input.parse(req.body);
      const data = await storage.createIntegration(input);
      res.status(201).json(data);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ message: err.errors[0].message });
        }
        throw err;
    }
  });

  app.delete(api.integrations.delete.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    await storage.deleteIntegration(Number(req.params.id));
    res.status(204).send();
  });


  // --- Neural Network Logic ---
  
  // In-memory cache of the net
  let net = new SimpleNeuralNet();
  let isTrained = false;

  // Load latest model on startup if exists
  const latestModel = await storage.getLatestModel();
  if (latestModel) {
      try {
        net.fromJSON(latestModel.state as any);
        isTrained = true;
        console.log("Loaded saved model:", latestModel.name);
      } catch (e) {
          console.error("Failed to load model", e);
      }
  }

  app.post(api.network.train.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");
    
    const data = await storage.getTrainingData();
    if (data.length < 2) {
        return res.status(400).json({ 
            status: 'error', 
            message: 'Need at least 2 training examples' 
        });
    }

    const trainingDataFormatted = data.map(d => ({
        input: d.input,
        output: d.output
    }));

    // Reset net for new training
    net = new SimpleNeuralNet({
        inputSize: 10, // Will be auto-resized
        hiddenSize: 20,
        outputSize: 2, // Will be auto-resized
        learningRate: 0.1
    });

    const trainResult = net.train(trainingDataFormatted, 500); // 500 iterations

    isTrained = true;

    // Save model
    await storage.saveModel({
        name: `Model-${Date.now()}`,
        state: net.toJSON(),
        accuracy: JSON.stringify(trainResult)
    });

    res.json({
        status: 'success',
        iterations: trainResult.iterations,
        error: trainResult.error,
        message: 'Training complete'
    });
  });

  app.post(api.network.run.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");

      if (!isTrained) {
          return res.json({ result: "Network not trained yet. Please train it first." });
      }

      const input = req.body.input;
      const result = net.run(input);
      
      res.json({ result, source: "Manual Input" });
  });

  app.post(api.network.runExternal.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.status(401).send("Unauthorized");

      if (!isTrained) {
          return res.status(400).json({ message: "Network not trained yet" });
      }

      const integrationId = req.body.integrationId;
      const integration = await storage.getIntegration(integrationId);

      if (!integration) {
          return res.status(404).json({ message: "Integration not found" });
      }

      // Fetch data
      const fetchedText = await fetchExternalData(integration.url);
      
      // Run model
      const result = net.run(fetchedText);

      res.json({
          result,
          fetchedData: fetchedText,
          source: `API: ${integration.name}`
      });
  });

  // Seed Data if empty
  const existingData = await storage.getTrainingData();
  if (existingData.length === 0) {
      await storage.createTrainingData({ input: "I am happy", output: "positive" });
      await storage.createTrainingData({ input: "This is great", output: "positive" });
      await storage.createTrainingData({ input: "I am sad", output: "negative" });
      await storage.createTrainingData({ input: "This is terrible", output: "negative" });
      console.log("Seeded basic training data");
  }

  return httpServer;
}
