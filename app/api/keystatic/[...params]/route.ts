import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "@/keystatic.config";
import { isAdminEnabled } from "@/lib/admin";

const notFound = () => new Response("Not found", { status: 404 });

export const { GET, POST } = isAdminEnabled
  ? makeRouteHandler({ config })
  : { GET: notFound, POST: notFound };
