import { LinearGradient } from '@visx/gradient';
import { dropShadow } from './style';

export function FigureDefs({ id }: { id: string }) {
  return (
    <defs>
      <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow
          dx={dropShadow.dx}
          dy={dropShadow.dy}
          stdDeviation={dropShadow.stdDeviation}
          floodColor={dropShadow.floodColor}
          floodOpacity={dropShadow.floodOpacity}
        />
      </filter>
      <LinearGradient id={`${id}-ray`} from="#7eb6ff" to="#1d5fbf" vertical />
      <LinearGradient id={`${id}-gold`} from="#ffe58a" to="#f5b700" vertical />
      <LinearGradient id={`${id}-wood`} from="#e0b07a" to="#a8703c" vertical />
      <LinearGradient id={`${id}-paper`} from="#fffdf6" to="#f6ead3" vertical />
      <LinearGradient id={`${id}-face`} from="#ffffff" to="#dbe8fb" vertical />
      <LinearGradient id={`${id}-mint`} from="#8ee0a0" to="#2e7d32" vertical />
    </defs>
  );
}
