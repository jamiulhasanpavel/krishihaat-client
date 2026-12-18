import "./globals.css";
import { Toaster } from "sonner";

export const metadata = {
  title: {
    default: "KrishiHaat",
    template: "%s | KrishiHaat",
  },
  description: "Pre-order fresh harvests directly from verified Bangladeshi farmers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
