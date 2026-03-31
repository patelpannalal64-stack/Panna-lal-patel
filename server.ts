import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import * as cheerio from "cheerio";
import cors from "cors";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Route to fetch RedNote video info
  app.post("/api/fetch-video", async (req, res) => {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      // 1. Resolve short link if necessary
      let targetUrl = url;
      if (url.includes("xhslink.com")) {
        const response = await axios.get(url, {
          maxRedirects: 5,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
          }
        });
        targetUrl = response.request.res.responseUrl;
      }

      // 2. Fetch the page content
      const pageResponse = await axios.get(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1"
        }
      });

      const $ = cheerio.load(pageResponse.data);
      
      // Xiaohongshu often stores video info in a script tag or meta tags
      // We'll try to find the video URL
      let videoUrl = $('meta[property="og:video"]').attr("content") || 
                     $('meta[name="twitter:video"]').attr("content");

      // Sometimes it's in the window.__INITIAL_STATE__
      if (!videoUrl) {
        const scripts = $("script").toArray();
        for (const script of scripts) {
          const content = $(script).html();
          if (content && content.includes("window.__INITIAL_STATE__")) {
            try {
              const jsonStr = content.split("window.__INITIAL_STATE__=")[1].split(";")[0];
              const state = JSON.parse(jsonStr);
              // Navigate through the state to find video URL
              // This path might change, but it's a common pattern
              const noteData = state.note?.noteDetailMap?.[Object.keys(state.note.noteDetailMap)[0]]?.note;
              if (noteData?.video?.media?.stream?.h264?.[0]?.masterUrl) {
                videoUrl = noteData.video.media.stream.h264[0].masterUrl;
              } else if (noteData?.video?.media?.stream?.h265?.[0]?.masterUrl) {
                videoUrl = noteData.video.media.stream.h265[0].masterUrl;
              }
            } catch (e) {
              console.error("Error parsing INITIAL_STATE", e);
            }
          }
        }
      }

      const title = $('meta[property="og:title"]').attr("content") || $("title").text();
      const thumbnail = $('meta[property="og:image"]').attr("content");

      if (!videoUrl) {
        return res.status(404).json({ error: "Could not find video URL. Make sure it's a video post." });
      }

      res.json({
        videoUrl,
        title,
        thumbnail,
        originalUrl: targetUrl
      });
    } catch (error: any) {
      console.error("Fetch error:", error.message);
      res.status(500).json({ error: "Failed to fetch video. Please check the URL." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
