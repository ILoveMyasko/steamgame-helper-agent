import "dotenv/config";
import { ChatOpenAI } from "@langchain/openai";
import { Agent } from 'node:https';
import {PrismaClient} from "../generated/prisma/client";
import {PrismaBetterSqlite3} from "@prisma/adapter-better-sqlite3";
import * as https from "node:https";
import { v4 as uuidv4 } from "uuid";


if (!process.env.DATABASE_URL) {
  console.error("Database URL is empty");
}
const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaBetterSqlite3({url: connectionString})
const prisma = new PrismaClient({adapter:adapter});

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";


async function getAccessToken(): Promise<string> {
    const authData = process.env.GIGACHAT_CREDENTIALS; // Ваша Base64 строка (AuthData)

    if (!authData) {
        throw new Error("GIGACHAT_CREDENTIALS не задан в .env");
    }

    const response = await fetch("https://ngw.devices.sberbank.ru:9443/api/v2/oauth", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept": "application/json",
            "RqUID": uuidv4(),
            "Authorization": `Basic ${authData}`
        },
        body: new URLSearchParams({
            scope: "GIGACHAT_API_PERS"
        }).toString()
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ошибка авторизации GigaChat: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.access_token;
}

async function initGigaChat() {
    const token = await getAccessToken();

    return new ChatOpenAI({
        apiKey: token,
        model: "GigaChat",
        configuration: {
            baseURL: "https://gigachat.devices.sberbank.ru/api/v1",
        },
        temperature: 0.7,
        streamUsage : false,
        streaming: false,
    });
}



export{prisma, initGigaChat }