import { Button } from '@/components/ui/Button'

interface ValidateButtonProps {
  onClick: () => void
  disabled?: boolean
}

/**
 * Botão grande de validação de acerto — principal elemento de controle
 * da professora durante a partida.
 */
export function ValidateButton({ onClick, disabled = false }: ValidateButtonProps) {
  return (
    <Button
      variant="secondary"
      size="xl"
      onClick={onClick}
      disabled={disabled}
      className="h-20 w-full max-w-md rounded-3xl text-3xl shadow-xl shadow-secondary/40 md:h-24"
      aria-label="Acertou! Registrar palavra correta e avançar"
    >
      <span className="text-4xl">✓</span> ACERTO!
    </Button>
  )
}
