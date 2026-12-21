export default function BatchProgress({ batch }) {
  const totalKg = Number(batch.totalKg);
  const availableKg = Number(batch.availableKg);

  if (!Number.isFinite(totalKg) || totalKg <= 0 || !Number.isFinite(availableKg)) {
    return null;
  }

  const bookedKg = Math.min(totalKg, Math.max(0, totalKg - availableKg));
  const bookedPercentage = (bookedKg / totalKg) * 100;
  const formatKg = (value) => value.toLocaleString("en-US");

  return (
    <div>
      <div
        role="progressbar"
        aria-label={`Kilograms booked for ${batch.cropName}`}
        aria-valuemin={0}
        aria-valuemax={totalKg}
        aria-valuenow={bookedKg}
        className="h-2 overflow-hidden rounded-full bg-[#edf4e9]"
      >
        <div
          className="h-full rounded-full bg-[#2f7d4f] transition-[width]"
          style={{ width: `${bookedPercentage}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between gap-3 text-xs text-[#68766d]">
        <span>{formatKg(bookedKg)} kg booked</span>
        <span>{formatKg(availableKg)} kg left</span>
      </div>
    </div>
  );
}
