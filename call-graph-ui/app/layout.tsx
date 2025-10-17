"use client"

import { useEffect } from "react";
// import type { Metadata } from "next";
import "./globals.scss";
import environment from "@/environment";

// export const metadata: Metadata = {
//   title: "Call Graph",
//   description: "Call Graph",
// };

declare global {
  interface Window {
    __webpack_public_path__: string;
  }
}

declare let __webpack_public_path__: string;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {


  useEffect(() => {
    environment.setupEnvironment();
    if (window.__webpack_public_path__ && __webpack_public_path__) {
      __webpack_public_path__ = window.__webpack_public_path__;
      console.log('webpack public path:', __webpack_public_path__);
    }
  }, []);


  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
