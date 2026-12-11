// La acción de un renglón en una lista con una acción por renglón (00 · R1.12, E60): se
// destaca solo la del primer renglón; las de los demás se ven como cualquier otra acción.
import { Button, type ButtonProps } from '../button/Button.tsx';

export function RowAction({ index, ...button }: Omit<ButtonProps, 'primary'> & { index: number }) {
  return <Button {...button} primary={index === 0} />;
}
