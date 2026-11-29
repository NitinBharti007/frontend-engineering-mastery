/** Build fixed-host URLs from editorial video IDs, never arbitrary frame URLs. */
export function youtubeVideoUrls(videoId: string) {
  if (videoId.length !== 11 || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;

  return {
    watch: "https://www.youtube.com/watch?v=" + videoId,
    embed:
      "https://www.youtube-nocookie.com/embed/" +
      videoId +
      "?autoplay=0&cc_load_policy=1&cc_lang_pref=en",
  };
}
