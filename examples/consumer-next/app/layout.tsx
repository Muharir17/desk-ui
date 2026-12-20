import type { ReactNode } from 'react';
import 'deskui/deskui.css';

export const metadata = {
  title: 'DeskUI Next consumer',
  description: 'Fixture App Router untuk paket tarball DeskUI',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
