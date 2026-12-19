import { isClerkAPIResponseError } from "@clerk/expo";

/** Turns an error from Clerk into a sentence that can be shown to the user. */
export function clerkErrorMessage(error: unknown): string {
  if (isClerkAPIResponseError(error)) {
    const first = error.errors[0];
    if (first) return first.longMessage ?? first.message;
  }
  if (error && typeof error === "object") {
    const { longMessage, message } = error as { longMessage?: unknown; message?: unknown };
    if (typeof longMessage === "string" && longMessage) return longMessage;
    if (typeof message === "string" && message) return message;
  }
  return "Something went wrong. Please try again.";
}

/** The Clerk error code (for example `form_param_unknown`), if there is one. */
export function clerkErrorCode(error: unknown): string | undefined {
  if (isClerkAPIResponseError(error)) return error.errors[0]?.code;
  if (error && typeof error === "object" && "code" in error) {
    const { code } = error as { code?: unknown };
    if (typeof code === "string") return code;
  }
  return undefined;
}
