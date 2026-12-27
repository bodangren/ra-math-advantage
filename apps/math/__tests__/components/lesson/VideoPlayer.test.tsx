import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { VideoPlayer } from "@/components/lesson/VideoPlayer";

describe("VideoPlayer", () => {
  it.each([
    "https://www.youtube.com/watch?v=abc123",
    "https://youtu.be/abc123",
    "https://example.com/video.mp4",
    "/videos/lesson.mp4",
  ])("offers %s only as an optional link", (videoUrl) => {
    const { container } = render(
      <VideoPlayer
        videoUrl={videoUrl}
        duration={12}
        thumbnailUrl="https://example.com/preview.jpg"
      />,
    );
    const link = screen.getByRole("link", { name: /optional video.*new tab/i });
    expect(link).toHaveAttribute("href", videoUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText(/12 minutes/)).toBeInTheDocument();
    expect(screen.queryByText(/transcript/i)).toBeNull();
    expect(container.querySelector("iframe,video,img,source")).toBeNull();
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,test",
    "//example.com/video",
    "http://example.com/video",
    "https://",
  ])("keeps the transcript available without opening %s", (videoUrl) => {
    const { container } = render(
      <VideoPlayer videoUrl={videoUrl} duration={1} transcript="The graph rises." />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    fireEvent.click(screen.getByText(/video transcript/i));
    expect(screen.getByText("The graph rises.")).toBeVisible();
    expect(container.querySelector("iframe,video,img,source")).toBeNull();
  });
});
