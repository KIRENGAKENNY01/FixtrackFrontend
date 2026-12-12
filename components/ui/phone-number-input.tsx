'use client';

import { Input, Select } from './field';

const callingCodes = [
  { code: '+250', country: 'Rwanda' },
  { code: '+256', country: 'Uganda' },
  { code: '+255', country: 'Tanzania' },
  { code: '+254', country: 'Kenya' },
  { code: '+27', country: 'South Africa' },
  { code: '+1', country: 'United States / Canada' },
  { code: '+44', country: 'United Kingdom' },
];

function splitNumber(value: string) {
  const option = callingCodes.find(({ code }) => value.startsWith(code));
  return option
    ? { code: option.code, local: value.slice(option.code.length).replace(/^\s+/, '') }
    : { code: '+250', local: value.replace(/^\+?\d{1,4}\s*/, '') };
}

export function PhoneNumberInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { code, local } = splitNumber(value);
  return (
    <div className="grid grid-cols-[minmax(145px,0.8fr)_minmax(0,1.5fr)] gap-2">
      <Select aria-label="Country calling code" value={code} onChange={(event) => onChange(`${event.target.value}${local}`)}>
        {callingCodes.map((item) => (
          <option key={item.code} value={item.code}>{item.country} ({item.code})</option>
        ))}
      </Select>
      <Input id={id} type="tel" inputMode="tel" autoComplete="tel-national" value={local}
        onChange={(event) => onChange(`${code}${event.target.value.replace(/^\+/, '')}`)} placeholder="78 123 4567" />
    </div>
  );
}
