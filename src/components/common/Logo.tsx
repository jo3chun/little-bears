import { BearLogo } from './Bear';

/** Little Bears logo: the bear cub's face on a honey tile. */
export function Logo({ size = 64 }: { size?: number }) {
  return <BearLogo size={size} />;
}
