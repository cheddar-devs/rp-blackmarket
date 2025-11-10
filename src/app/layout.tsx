import "./globals.css";
import Providers from "./providers";
import NavBar from "@/components/NavBar";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>The Black Ark</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="site">
        <Providers>
          <NavBar />
          <main className="container">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
