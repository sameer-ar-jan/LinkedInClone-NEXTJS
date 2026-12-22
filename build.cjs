const esbuild = require("esbuild");
const fs = require("node:fs");

async function build(serve = false, port = 3000) {
  if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
  const options = {
    entryPoints: ["src/index.js"],
    outfile: serve ? "public/app.js" : "build/app.js",
    write: !serve,
    bundle: true,
    minify: !serve,
    loader: { ".js": "jsx" },
    define: {
      "process.env.REACT_APP_MODE": JSON.stringify(
        process.env.REACT_APP_MODE || "demo",
      ),
      "process.env.NODE_ENV": JSON.stringify(
        serve ? "development" : "production",
      ),
      "process.env.PUBLIC_URL": '""',
    },
  };
  if (!serve) fs.cpSync("public", "build", { recursive: true });
  if (!serve) return esbuild.build(options);
  const context = await esbuild.context(options);
  const serveOptions = { host: "127.0.0.1", servedir: "public" };
  let server;
  try {
    server = await context.serve({ ...serveOptions, port });
  } catch (error) {
    if (!port || !/address already in use/i.test(error.message)) throw error;
    console.log(`Port ${port} is busy. Choosing an available port.`);
    server = await context.serve({ ...serveOptions, port: 0 });
  }
  const url = "http://127.0.0.1:" + server.port;
  console.log(url);
  return { context, url };
}
module.exports = build;
if (require.main === module)
  build(process.argv[2] === "serve", Number(process.env.PORT || 3000));
