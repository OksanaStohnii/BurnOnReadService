import { Request, Response, NextFunction } from "express";
import { access, appendFile, writeFile, constants } from 'node:fs/promises';
import * as path from "node:path";

const LOG_DIR = path.join(__dirname, "..", "..", "logs");
const LOG_FILE = path.join(LOG_DIR, "logs.txt");

async function addLogMessage(message: string):Promise<void> {
    try {
        if (message.length > 20) {
            await appendFile(LOG_FILE, message + "\n")
        } else {
            throw Error("Message is not as expected. Please check format");
        }
    } catch(error) {

    }
}

async function fileExists() {
    try {
        await access(LOG_FILE, constants.F_OK);
        return true;
    }
    catch (error) {
        return false
    }
}

async function createLogFile(): Promise<void> {
    try {
        await writeFile(LOG_FILE, "", { encoding: "utf-8" })
    } catch (error) {
        console.error(error)
    }
}

fileExists().then((exists) => {
  if (!exists) {
    return createLogFile();
  }
}).catch((error) => console.log(error));

//iife
(async ()=>{
    try {
        await access('LOG_FILE', constants.F_OK);
        await writeFile(LOG_FILE, "", { encoding: "utf-8" })
    } catch (error) {
        console.error(error)
    }
})()
console.log('LOG_DIR', LOG_DIR)

export async function logger (req:Request, res:Response, next: NextFunction) {
    const {ip, method, url} = req;

 /**dataTime */
    const dataTime = new Date().toISOString();
    await addLogMessage([dataTime, method, ip, url].join(" "))
    next()
}