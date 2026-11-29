// Logical delivery steps, not measured network timings.
export const httpVersions = ["HTTP/1.0", "HTTP/1.1", "HTTP/2", "HTTP/3"] as const;
export type HttpVersion = (typeof httpVersions)[number];

export function transferTimeline(version: HttpVersion, loss: boolean) {
  const sequential = version === "HTTP/1.0" || version === "HTTP/1.1";
  const image = loss ? [0, 1, 1, 1, 2, 3] : [0, 1, 2, 3];
  const stylesheet = sequential
    ? [...Array<number>(image.length).fill(0), 1, 2]
    : loss && version === "HTTP/2"
      ? [0, 1, 1, 1, 2]
      : [0, 1, 2];
  const end = Math.max(image.length, stylesheet.length) - 1;

  return Array.from({ length: end + 1 }, (_, tick) => {
    const imageReceived = image[Math.min(tick, image.length - 1)];
    const styleReceived = stylesheet[Math.min(tick, stylesheet.length - 1)];
    const recovering = loss && tick >= 2 && tick <= 3;
    return {
      imageReceived,
      styleReceived,
      imageRecovering: recovering,
      styleBlocked: recovering && version === "HTTP/2",
      styleWaiting: sequential && tick < image.length - 1,
    };
  });
}
