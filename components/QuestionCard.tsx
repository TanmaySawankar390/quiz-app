"use client";

export default function QuestionCard({
  index,
  prompt,
  choices,
  selected,
  onSelect
}: {
  index: number;
  prompt: string;
  choices: string[];
  selected: string | null;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="text-lg font-semibold min-h-[60px] text-justify">{`Q${index + 1}. ${prompt}`}</div>
      <div className="space-y-2">
        {choices.map((c) => {
          const isSelected = selected === c;
          return (
            <label
              key={c}
              className={[
                "flex items-center gap-3 rounded-lg border px-3 py-2 cursor-pointer transition hover:shadow-sm",
                isSelected ? "border-brand-600 bg-brand-50" : "border-gray-200 bg-white"
              ].join(" ")}
            >
              <input
                type="radio"
                name={`q-${index}`}
                checked={isSelected}
                onChange={() => onSelect(c)}
              />
              <span>{c}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
