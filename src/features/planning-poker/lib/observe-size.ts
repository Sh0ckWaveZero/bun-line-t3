export const observeSize = (element: Element, onResize: () => void) => {
  if (typeof ResizeObserver === "undefined") return () => {};
  const observer = new ResizeObserver(onResize);
  try {
    observer.observe(element);
  } catch (error) {
    observer.disconnect();
    throw error;
  }
  return () => observer.disconnect();
};
