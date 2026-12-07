import { handleContactPost } from "@/lib/contact-handler";

export const runtime = "nodejs";
export const maxDuration = 60;
export const POST = handleContactPost;
