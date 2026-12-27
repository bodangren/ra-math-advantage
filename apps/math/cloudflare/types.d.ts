// Vinext creates this JavaScript module after the first type check.
// The Worker checks the default export before it calls the handler.
declare module "*/dist/server/index.js" {
  const handler: unknown;
  export default handler;
}
