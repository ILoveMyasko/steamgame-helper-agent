import "dotenv/config";
import {PrismaClient} from "../generated/prisma/client";
import {Pool, types} from "pg";
import {PrismaPg} from "@prisma/adapter-pg";
import {ChatGoogle} from "@langchain/google";
types.setTypeParser(20, (val) => val.toString());
if (!process.env.DATABASE_URL) {
  console.error("Database URL is empty");
}
const connectionString = `${process.env.DATABASE_URL}`;
console.log(connectionString);
const pool = new Pool({ connectionString});
const adapter = new PrismaPg(pool as any);
const prisma = new PrismaClient({adapter:adapter});


const geminiApiKey = process.env.GEMINI_KEY;
if (!geminiApiKey){
    throw new Error("Specify gemini API key in .env");
}
const model = new ChatGoogle({
    apiKey: geminiApiKey,
    model: "gemini-3.1-flash-lite-preview",
});

export{prisma, model }