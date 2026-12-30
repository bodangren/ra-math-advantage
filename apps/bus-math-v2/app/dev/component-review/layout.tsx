import { ConvexClientProvider } from "@/components/ConvexClientProvider";

export default function ComponentReviewLayout({ children }: { children: React.ReactNode }) {
  return <ConvexClientProvider>{children}</ConvexClientProvider>;
}
