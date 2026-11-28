
export const SUPPORT_OPEN_EVENT =
  "marketpe:open-support";

export function openSupport(
  topicId: string = "home"
) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent(SUPPORT_OPEN_EVENT, {
      detail: {
        topicId,
      },
    })
  );
}
