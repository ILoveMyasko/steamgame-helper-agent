import {PrismaClient} from "@prisma/client/extension";
import {GigaChat} from "langchain-gigachat";
import { Agent } from 'node:https';

export const prisma = PrismaClient()

const httpsAgent = new Agent({
    rejectUnauthorized: false,
});

export const llm = new GigaChat({
    credentials : ""
})