import "./globals.css";

export const metadata = {
  title: "OJSS - Furry Random Picture Archive",
  description:
    "一页服务，安静托起一张插画。OJSS 把随机插画当作一个安静的背景语气词，而不是页面主角。",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
