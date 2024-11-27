import { cn } from "../lib/utils";

export default function ContextualButton({ displayText, busy, busyText, onClick }: { displayText: string, busy: boolean, busyText: string, onClick: (event: React.MouseEvent) => void }) {
  return (
    <div
        className={cn([
            'ring-[#3aa69f]',
            'bg-[#93dac9]',
            'text-[#1d4443]',
            'hover:ring-[#46b9b2]',
            'hover:bg-[#a1e1d1]',
            'hover:text-[#2c5a58]',
            'cursor-pointer',
            'ring-1 text-xs py-[0.1rem] px-[1rem] rounded-sm'])}
        onClick={onClick}
    >
        {
            !busy ?
            <span>{displayText}</span>
            : <span className="animate-pulse">{busyText}</span>
        }
    </div>
  );
}