import redisClient from "../config/redis";
import { SpreadsheetJSON } from "../models/spreadsheet";

// Saves spreadsheets as JSON strings in Redis.
export const saveSpreadsheet = async (
  sheetId: string,
  spreadsheet: SpreadsheetJSON
) => {
  await redisClient.set(`sheets:${sheetId}`, JSON.stringify(spreadsheet));
  await redisClient.sadd("sheetIds", sheetId);
  return sheetId;
};

// Gets and parses JSON spreadsheets from Redis
export const getSpreadsheet = async (sheetId: string) => {
  const raw = await redisClient.get(`sheets:${sheetId}`);
  try {
    const spreadsheetJSON: SpreadsheetJSON = JSON.parse(raw);
    return spreadsheetJSON;
  } catch {
    throw new Error("Error fetching spreadsheet");
  }
};

// Gets all sheetIds from Redis
export const getSheetIds = async () => {
  const sheetIds = await redisClient.smembers("sheetIds");
  return sheetIds;
};

// Deletes a spreadsheet from Redis
export const deleteSpreadsheet = async (sheetId: string) => {
  await redisClient.del(`sheets:${sheetId}`);
  await redisClient.srem("sheetIds", sheetId);
  return sheetId;
};
