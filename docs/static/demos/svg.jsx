import { useEffect, useState } from "lilact";

const Hand = ({ angle, length, ...rest }) => (
  <line y2={-length} transform={`rotate(${angle})`} stroke="currentColor" strokeLinecap="round" {...rest} />
);

export default function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = now.getHours() + minutes / 60;

  return (
    <svg viewBox="-60 -60 120 120" style={{ width: "100%", maxWidth: 300 }} role="img" aria-label={now.toLocaleTimeString()}>
      <circle r="56" fill="#08090a" stroke="#3a3d3e" />
      {Array.from({ length: 60 }, (_, i) => (
        <line
          key={i}
          y1={i % 5 ? -51 : -47}
          y2="-53"
          transform={`rotate(${i * 6})`}
          stroke="currentColor"
          strokeWidth={i % 5 ? 0.6 : 1.4}
          strokeOpacity={i % 5 ? 0.4 : 1}
        />
      ))}
      <Hand angle={hours * 30} length={26} strokeWidth={3} />
      <Hand angle={minutes * 6} length={38} strokeWidth={2} />
      <Hand angle={seconds * 6} length={44} strokeWidth={0.8} />
      <circle r="2.4" fill="currentColor" />
    </svg>
  );
}
