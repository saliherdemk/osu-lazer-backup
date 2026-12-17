const { ipcMain, dialog } = require("electron");
const path = require("node:path");
const fs = require("fs");
const { pipeline } = require("node:stream/promises");
const axios = require("axios");

const { version } = require("../../package.json");
const DOWNLOAD_URL = "https://mirror.hinamizawa.ai/api/v1/hinai/d/";
const STATUS_URL = "https://mirror.hinamizawa.ai/api/status";
const USER_AGENT = `osu-lazer-backup/${version} (+discord: phronesis6975)`;

function registerRestoreHandlers() {
  ipcMain.handle("check-mirror-status", async () => {
    try {
      const response = await axios({
        method: "get",
        url: STATUS_URL,
        timeout: 5000,
        headers: { "User-Agent": USER_AGENT },
      });
      const { status, ready, service, version } = response.data || {};
      if (status === "ok" && ready) {
        return { connected: true, service, version };
      }
      return {
        connected: false,
        error: `Mirror reported status "${status}", ready: ${ready}`,
      };
    } catch (error) {
      const code = error.response ? error.response.status : null;
      return {
        connected: false,
        error: code ? `HTTP ${code}` : error.message,
      };
    }
  });

  ipcMain.handle("restore-open-file-dialog", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "Json", extensions: ["json"] }],
    });

    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths[0];
    } else {
      return null;
    }
  });

  ipcMain.handle("read-json-file", async (_event, filePath) => {
    try {
      const fileContent = await fs.promises.readFile(filePath, "utf8");
      return JSON.parse(fileContent);
    } catch (error) {
      throw new Error(`Failed to read JSON file: ${error.message}`);
    }
  });

  ipcMain.handle("open-folder-dialog", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openDirectory"],
    });

    if (!result.canceled) {
      return result.filePaths[0];
    } else {
      return null;
    }
  });

  ipcMain.handle("download-beatmapset", async (_event, id, savePath) => {
    const url = `${DOWNLOAD_URL}${id}`;
    const filePath = path.join(savePath, `beatmapset-${id}.osz`);

    let response;
    try {
      response = await axios({
        method: "get",
        url,
        responseType: "stream",
        headers: { "User-Agent": USER_AGENT },
      });
    } catch (error) {
      const status = error.response ? error.response.status : null;
      return {
        status,
        error: status
          ? `Mirror responded with HTTP ${status}`
          : `Network error: ${error.message}`,
      };
    }

    try {
      await pipeline(response.data, fs.createWriteStream(filePath));
      return { status: response.status };
    } catch (error) {
      return {
        status: null,
        error: `Failed to download beatmapset ${id}: ${error.message}`,
      };
    }
  });
}

module.exports = { registerRestoreHandlers };
