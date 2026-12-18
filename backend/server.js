
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;



// 1. MIDDLEWARE

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json());



// 2. API CONFIGURATION


const JOBTECH_API_URL = process.env.JOBTECH_API_URL;

if (!JOBTECH_API_URL) {
    throw new Error("JOBTECH_API_URL is missing in .env");
}



// 3. HEALTH CHECK


app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Jobbigo backend is running"
    });
});



// 4. SEARCH JOBS


app.get("/api/jobs", async (req, res) => {
    try {
        const {
            q = "",
            location = "",
            limit = "20",
            offset = "0",
            sort = "relevance"
        } = req.query;

        // Validate pagination values
        const parsedLimit = Number(limit);
        const parsedOffset = Number(offset);

        if (
            !Number.isInteger(parsedLimit) ||
            parsedLimit < 1 ||
            parsedLimit > 100
        ) {
            return res.status(400).json({
                error: "Limit must be a number between 1 and 100."
            });
        }

        if (
            !Number.isInteger(parsedOffset) ||
            parsedOffset < 0 ||
            parsedOffset > 2000
        ) {
            return res.status(400).json({
                error: "Offset must be a number between 0 and 2000."
            });
        }

        // Build the free-text search query
        const searchTerms = [q, location]
            .map((value) => String(value).trim())
            .filter(Boolean);

        const searchQuery = searchTerms.join(" ");

        // Translate sorting options
        const allowedSortOptions = {
            relevance: "relevance",
            newest: "pubdate-desc"
        };

        const apiSort = allowedSortOptions[sort];

        if (!apiSort) {
            return res.status(400).json({
                error: "Unsupported sorting option."
            });
        }

        // Build JobTech API URL
        const apiUrl = new URL(
            `${JOBTECH_API_URL}/search`
        );

        if (searchQuery) {
            apiUrl.searchParams.set("q", searchQuery);
        }

        apiUrl.searchParams.set("limit", parsedLimit);
        apiUrl.searchParams.set("offset", parsedOffset);
        apiUrl.searchParams.set("sort", apiSort);

        // Request advertisements from JobTech
        const response = await fetch(apiUrl, {
            headers: {
                Accept: "application/json"
            },
            signal: AbortSignal.timeout(15000)
        });

        if (!response.ok) {
            console.error(
                "JobTech API error:",
                response.status
            );

            return res.status(502).json({
                error: "Could not retrieve jobs from JobTech."
            });
        }

        const data = await response.json();

        // Return search results
        res.json({
            total: data.total?.value ?? 0,
            limit: parsedLimit,
            offset: parsedOffset,
            hits: data.hits ?? []
        });

    } catch (error) {
        console.error("Job search error:", error);

        if (
            error.name === "TimeoutError" ||
            error.name === "AbortError"
        ) {
            return res.status(504).json({
                error: "The job search service took too long to respond."
            });
        }

        res.status(500).json({
            error: "An unexpected server error occurred."
        });
    }
});



// 5. START SERVER


app.listen(PORT, () => {
    console.log(
        `Jobbigo backend running at http://localhost:${PORT}`
    );
});
