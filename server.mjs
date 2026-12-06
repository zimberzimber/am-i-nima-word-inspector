import { createServer } from "node:http"
import { readFileSync, existsSync } from "fs"

const port = 6767

const TYPE_MAP = {
    ["js"]: "text/javascript",
    ["mjs"]: "text/javascript",
    ["css"]: "text/css",
    ["json"]: "application/json",
    ["ico"]: "image/png",
}

const server = createServer(async (req, res) => {
    try {
        if (!req.url)
            throw "Empty URL."

        if (req.url?.includes(".."))
            throw "Contains parent folder."

        if (req.url == "/") {
            const html = readFileSync("./index.html")
            res.writeHead(200, { "Content-Type": "text/html charset=utf-8" })
            res.end(html)
            return
        }

        const filePath = `./${req.url}`
        if (existsSync(filePath)) {
            const ext = req.url?.split(".").at(-1)
            res.writeHead(200, { "Content-Type": TYPE_MAP[ext] })
            res.end(readFileSync(`./${req.url}`))
            return
        }

        throw "Not found."
    } catch (err) {
        res.writeHead(404, { "Content-Type": "text/plain" })
        res.end("Not Found")
    }
})

server.listen(port, () => console.log(`Listening on port: ${port}`))