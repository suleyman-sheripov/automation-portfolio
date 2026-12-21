import { Plus } from "lucide-react";
export function CaseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="case-button" onClick={onClick}>
      Смотреть кейс
      <Plus size={16} strokeWidth={1.6} aria-hidden="true" />
    </button>
  );
}
