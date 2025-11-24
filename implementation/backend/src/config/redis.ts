import Redis from "ioredis";

const redisClient = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379"
);

redisClient.on("error", (err) => console.log("Redis Client Error", err));

export const connectRedis = async () => {
  await new Promise<void>((resolve) => {
    redisClient.on("ready", () => {
      console.log("Redis Client Connected");
      resolve();
    });
  });
};

export default redisClient;
