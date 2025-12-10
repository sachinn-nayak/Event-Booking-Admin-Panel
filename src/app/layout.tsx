import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Event Booking Admin',
  description: 'Admin panel for managing events',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

