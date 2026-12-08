export const printComponent = async (
  element: HTMLElement,
  pageStyle?: string
) => {
  if (!element) {
    console.error("Print ref is null");
    return;
  }

  // Clone the element
  const clonedElement = element.cloneNode(true) as HTMLElement;
  document.body.appendChild(clonedElement); // Append directly to body

  // Apply print styles
  const styleElement = document.createElement("style");
  styleElement.innerHTML = `
    @media print {
      body > *:not(:last-child) { display: none !important; }
    }
    ${pageStyle || ""}
  `;
  document.head.appendChild(styleElement);

  // Cleanup function
  const cleanup = () => {
    clonedElement.remove();
    styleElement.remove();
    window.removeEventListener("afterprint", cleanup);
    mediaQuery?.removeEventListener("change", mediaListener);
  };

  // Listen for `afterprint` event
  window.addEventListener("afterprint", cleanup);

  // Use `matchMedia('print')` as an extra check
  const mediaQuery = window.matchMedia("print");
  const mediaListener = (event: MediaQueryListEvent) => {
    if (!event.matches) cleanup(); // Fires when printing ends
  };
  mediaQuery.addEventListener("change", mediaListener);

  // Wait for all images to load (or fail) before printing
  const images = clonedElement.querySelectorAll("img");
  const imagePromises = Array.from(images).map((img) => {
    if (img.complete) {
      return Promise.resolve();
    } else {
      return new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => {
          resolve(); // Resolve even if the image fails to load
        };
      });
    }
  });

  try {
    await Promise.all(imagePromises);
    // Print the element after all images are either loaded or failed
    window.print();
  } catch (error) {
    console.error("Unexpected error during image loading:", error);
    cleanup(); // Cleanup in case of unexpected errors
  }

  // Fallback cleanup (if neither `afterprint` nor `matchMedia` fires)
  setTimeout(cleanup, 2000);
};
