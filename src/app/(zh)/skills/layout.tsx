import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: {
    canonical: '/skills',
  },
};

export default function SkillsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
