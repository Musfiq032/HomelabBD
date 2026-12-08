"use client"

import Script from 'next/script';
import { useEffect, useState } from 'react';

declare global {
  interface Window {
    Tawk_API?: {
      hideWidget?: () => void;
      showWidget?: () => void;
      setAttributes?: (attributes: {
        position?: {
          corner?: string;
          offset?: string;
        }
      }) => void;
      [key: string]: any;
    };
  }
}

const TawkToWidget = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobileCheck = window.innerWidth < 768;
      setIsMobile(mobileCheck);
      return mobileCheck;
    };

    // Initial check
    checkMobile();

    const handleResize = () => {
      const mobile = checkMobile();
      if (window.Tawk_API) {
        adjustWidget(mobile);
      }
    };

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Check periodically until Tawk_API is available
    const interval = setInterval(() => {
      if (window.Tawk_API) {
        adjustWidget(isMobile);
        clearInterval(interval);
      }
    }, 500);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(interval);
    };
  }, [isMobile]);

  const adjustWidget = (mobile: boolean) => {
    if (!window.Tawk_API) return;

    try {
      if (mobile) {
        // Hide or adjust position for mobile
        window.Tawk_API.hideWidget?.();

        // Optional: Change position if you want to show it in a different location
        // window.Tawk_API.setAttributes?.({
        //   position: {
        //     corner: 'bottom-left',
        //     offset: '10px'
        //   }
        // });
        // window.Tawk_API.showWidget?.();
      } else {
        // Show and reset to default position for desktop
        window.Tawk_API.showWidget?.();
        // window.Tawk_API.setAttributes?.({
        //   position: {
        //     corner: 'bottom-right',
        //     offset: '20px'
        //   }
        // });
      }
    } finally {

    }
  };

  return (
    <div>
      <Script
        id="tawkto-script"
        strategy="afterInteractive"
        onLoad={() => adjustWidget(isMobile)}
        dangerouslySetInnerHTML={{
          __html: `
            var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
            (function() {
              var s1 = document.createElement("script"),
                  s0 = document.getElementsByTagName("script")[0];
              s1.async = true;
              s1.src = "https://embed.tawk.to/67e3dddb591d01190a171fc5/1in91l8sp";
              s1.charset = "UTF-8";
              s1.setAttribute("crossorigin", "*");
              s0.parentNode.insertBefore(s1, s0);
            })();
          `,
        }}
      />
    </div>
  );
};

export default TawkToWidget;