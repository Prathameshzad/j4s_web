import { Input, Switch } from '@/component/ui/CustomUI';

export default function MarkEntryRow({ student, maxMarks, value, onChange, disabled }) {
  const { marks, isAbsent, remarks } = value;

  const handleAbsent = (checked) => {
    onChange({ ...value, isAbsent: checked, marks: checked ? '' : marks });
  };

  const handleMarks = (e) => {
    const v = e.target.value;
    if (v === '') { onChange({ ...value, marks: '' }); return; }
    const num = parseFloat(v);
    if (isNaN(num)) return;
    if (num < 0) return;
    onChange({ ...value, marks: num });
  };

  const marksNum = parseFloat(marks);
  const isOver = !isNaN(marksNum) && marksNum > maxMarks;

  return (
    <>
      {/* Roll No */}
      <td className="px-4 py-3 text-sm font-bold text-ink-soft">
        {student.rollNumber || '—'}
      </td>

      {/* Name */}
      <td className="px-4 py-3">
        <div className="text-[15px] font-bold text-ink">
          {[student.firstName, student.lastName].filter(Boolean).join(' ') || student.name}
        </div>
      </td>

      {/* Absent */}
      <td className="px-4 py-3 text-center">
        <Switch
          checked={isAbsent}
          onCheckedChange={handleAbsent}
          disabled={disabled}
          aria-label="Absent"
        />
      </td>

      {/* Marks */}
      <td className="px-4 py-3">
        <div className="relative">
          <Input
            size="sm"
            type="number"
            min={0}
            max={maxMarks}
            step="0.5"
            value={isAbsent ? '' : marks}
            onChange={handleMarks}
            disabled={isAbsent || disabled}
            placeholder={isAbsent ? 'AB' : `0–${maxMarks}`}
            aria-label={`Marks out of ${maxMarks}`}
            invalid={isOver}
            className={`!w-28 !px-3 font-bold text-center ${isOver ? '!bg-berry-soft !text-berry' : ''}`}
          />
          {isOver && (
            <p className="absolute left-0 top-full mt-0.5 text-[11px] font-bold text-danger whitespace-nowrap">
              Max {maxMarks}
            </p>
          )}
        </div>
      </td>

      {/* Remarks */}
      <td className="px-4 py-3">
        <Input
          size="sm"
          type="text"
          value={remarks}
          onChange={e => onChange({ ...value, remarks: e.target.value })}
          placeholder={disabled ? '' : "Optional note"}
          disabled={disabled}
          aria-label="Remarks"
          className="!px-3 !text-sm"
        />
      </td>

      {/* Status indicator */}
      <td className="px-4 py-3 text-center">
        {isAbsent ? (
          <span className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-red-50 text-danger">AB</span>
        ) : marks !== '' && !isOver ? (
          <span className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-mint-soft text-mint-text">✓</span>
        ) : (
          <span className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold bg-surface-alt text-faint">—</span>
        )}
      </td>
    </>
  );
}
