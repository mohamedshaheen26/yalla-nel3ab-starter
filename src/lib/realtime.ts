import type { RealtimeChannel } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

// Every subscription gets its own topic. supabase-js hands back the channel that
// already holds a topic, and adding a callback to a channel that is already
// subscribed throws. That throw happens inside an effect, and in a release build
// an uncaught error closes the app, so a screen that mounts twice while the
// first one is still tearing down could close the app with nothing on screen.
function ownTopic(topic: string) {
  return `${topic}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Opens a realtime channel and returns the way to close it.
 *
 * A realtime failure must never be fatal: the screens already reload their data
 * on their own, so a channel that cannot open only means the screen is not live.
 */
export function openChannel(
  topic: string,
  configure: (channel: RealtimeChannel) => RealtimeChannel,
  options?: { sharedTopic?: boolean; onStatus?: Parameters<RealtimeChannel["subscribe"]>[0] },
): () => void {
  try {
    const channel = configure(supabase.channel(options?.sharedTopic ? topic : ownTopic(topic)));

    channel.subscribe((status, error) => {
      options?.onStatus?.(status, error);
      if (error) console.error(`The ${topic} channel reported an error:`, error);
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  } catch (error) {
    console.warn(`Could not open the ${topic} channel:`, error);

    return () => {};
  }
}
