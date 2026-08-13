import type { Metadata } from "next";
import Script from "next/script";
import ClarityScript from "./components/ClarityScript";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dr. Vrushali Saraswat | Happiness Holistic Clinic",
  description:
    "Doctor by Profession. Healer by Choice. Helping accomplished professionals master emotional well-being, purpose, and happiness.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>

        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-FF2YB3SFVS"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-FF2YB3SFVS');
          `}
        </Script>

        {/* Meta Pixel Code */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1273781874671454');
            fbq('track', 'PageView');
          `}
        </Script>

        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1273781874671454&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>

        {/* End Meta Pixel Code */}

        {/* Microsoft Clarity - only loads on www.drvrushali.com */}
        <ClarityScript />

      </head>

      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
