/**
 * Layered forest scenery behind the app: pine canopy above, undergrowth below,
 * ferns at the sides and slow golden fireflies. Purely decorative.
 */
export default function ForestBackdrop() {
  const flies = [
    { top: "12%", left: "7%", delay: "0s", scale: 1 },
    { top: "16%", left: "64%", delay: "2.6s", scale: 0.7 },
    { top: "21%", left: "86%", delay: "1.4s", scale: 0.9 },
    { top: "26%", left: "17%", delay: "3.8s", scale: 1.2 },
    { top: "31%", left: "45%", delay: "5.1s", scale: 0.6 },
    { top: "35%", left: "93%", delay: "0.7s", scale: 1 },
    { top: "39%", left: "24%", delay: "2.1s", scale: 0.8 },
    { top: "43%", left: "69%", delay: "4.6s", scale: 0.7 },
    { top: "47%", left: "8%", delay: "1.1s", scale: 1.1 },
    { top: "52%", left: "52%", delay: "3.3s", scale: 0.6 },
    { top: "56%", left: "79%", delay: "5.8s", scale: 0.9 },
    { top: "61%", left: "31%", delay: "0.4s", scale: 1.2 },
    { top: "65%", left: "90%", delay: "2.9s", scale: 0.7 },
    { top: "69%", left: "12%", delay: "4.2s", scale: 0.9 },
    { top: "73%", left: "58%", delay: "1.8s", scale: 1.1 },
    { top: "77%", left: "36%", delay: "5.4s", scale: 0.6 },
    { top: "81%", left: "84%", delay: "3.6s", scale: 0.8 },
    { top: "85%", left: "21%", delay: "0.9s", scale: 1 },
    { top: "88%", left: "66%", delay: "4.9s", scale: 0.7 },
    { top: "92%", left: "44%", delay: "2.3s", scale: 0.9 },
    { top: "24%", left: "36%", delay: "6.2s", scale: 0.5 },
    { top: "50%", left: "66%", delay: "7.1s", scale: 0.5 },
    { top: "58%", left: "4%", delay: "6.7s", scale: 0.6 },
    { top: "94%", left: "88%", delay: "5.6s", scale: 0.8 },
  ];

  return (
    <div className="forest-backdrop" aria-hidden="true">
      {/* canopy */}
      <svg className="forest-top" viewBox="0 0 540 210" preserveAspectRatio="none">
        <defs>
          <linearGradient id="canopy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#04120a" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#04120a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="540" height="210" fill="url(#canopy)" />
        <g fill="#061a10" fillOpacity="0.9">
          <path d="M-10 0h120l-22 34-16-10-14 30-16-18-12 24-14-30-14 16-12-16z" />
          <path d="M96 0h120l-20 46-18-14-16 38-18-22-14 30-16-20-16 24-14-18-10 14z" />
          <path d="M204 0h104l-16 26-14-8-12 24-14-16-12 22-14-18-10 12z" />
          <path d="M300 0h132l-24 40-16-12-14 34-18-20-14 28-16-26-14 16z" />
          <path d="M420 0h130l-18 32-16-12-14 30-16-18-14 26-16-22-12 14z" />
        </g>
        <g stroke="#0a2317" strokeWidth="1.5" fill="none" opacity="0.85">
          <path d="M46 0v74M96 0v58M152 0v88M214 0v64M268 0v80M340 0v70M404 0v92M468 0v66M516 0v84" />
        </g>
      </svg>

      {/* fern fronds at the sides */}
      <svg className="forest-side forest-side-left" viewBox="0 0 74 500" preserveAspectRatio="none">
        <g fill="none" stroke="#79a888" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
          <path d="M14 500C34 380 30 250 12 120" />
          <path d="M20 430c-14-4-20-14-20-30 16 2 24 12 24 28z" fill="#4f8266" fillOpacity="0.28" />
          <path d="M24 380c14-6 22-16 24-32-16 0-26 8-28 24z" fill="#4f8266" fillOpacity="0.22" />
          <path d="M26 330c-14-4-20-14-20-30 16 2 24 12 24 28z" fill="#4f8266" fillOpacity="0.28" />
          <path d="M28 282c14-6 22-16 24-32-16 0-26 8-28 24z" fill="#4f8266" fillOpacity="0.22" />
          <path d="M26 234c-14-4-20-14-20-30 16 2 24 12 24 28z" fill="#4f8266" fillOpacity="0.28" />
          <path d="M24 186c14-6 22-16 24-32-16 0-26 8-28 24z" fill="#4f8266" fillOpacity="0.22" />
          <path d="M20 140c-12-4-18-14-18-28 14 2 22 12 22 26z" fill="#4f8266" fillOpacity="0.28" />
        </g>
      </svg>
      <svg className="forest-side forest-side-right" viewBox="0 0 74 500" preserveAspectRatio="none">
        <g fill="none" stroke="#79a888" strokeWidth="1.6" strokeLinecap="round" opacity="0.5">
          <path d="M14 500C34 380 30 250 12 120" />
          <path d="M20 430c-14-4-20-14-20-30 16 2 24 12 24 28z" fill="#4f8266" fillOpacity="0.25" />
          <path d="M24 380c14-6 22-16 24-32-16 0-26 8-28 24z" fill="#4f8266" fillOpacity="0.2" />
          <path d="M26 330c-14-4-20-14-20-30 16 2 24 12 24 28z" fill="#4f8266" fillOpacity="0.25" />
          <path d="M28 282c14-6 22-16 24-32-16 0-26 8-28 24z" fill="#4f8266" fillOpacity="0.2" />
          <path d="M26 234c-14-4-20-14-20-30 16 2 24 12 24 28z" fill="#4f8266" fillOpacity="0.25" />
          <path d="M24 186c14-6 22-16 24-32-16 0-26 8-28 24z" fill="#4f8266" fillOpacity="0.2" />
        </g>
      </svg>

      {/* undergrowth / meadow line */}
      <svg className="forest-bottom" viewBox="0 0 540 190" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06190f" stopOpacity="0" />
            <stop offset="100%" stopColor="#03110a" stopOpacity="0.96" />
          </linearGradient>
        </defs>
        <rect width="540" height="190" fill="url(#ground)" />
        <g fill="#05160d" fillOpacity="0.92">
          <path d="M-12 190v-52l18-30 12 22 16-38 14 30 14-20 12 26 16-40 14 34 12-22 14 28 16-34 14 30 12-18 14 26 16-38 14 32 12-20 14 26 16-34 14 30 12-22 14 28 16-36 14 32 12-18 14 26 16-30 14 26 12-16 14 22 12-14v56z" />
        </g>
        <g fill="none" stroke="#2f6a49" strokeWidth="1.3" strokeLinecap="round" opacity="0.5">
          <path d="M28 190c4-26 12-46 26-60M96 190c-2-22-8-40-18-54M168 190c3-24 11-42 24-54M252 190c-2-22-8-40-18-54M330 190c3-24 11-42 24-54M414 190c-2-22-8-40-18-54M494 190c3-24 11-42 24-54" />
        </g>
      </svg>

      {/* gold corner flourishes framing the whole app */}
      <svg
        className="absolute left-0 top-0 z-0"
        width="118"
        height="118"
        viewBox="0 0 118 118"
        style={{ opacity: 0.6 }}
      >
        <g fill="none" stroke="#e2c68a" strokeWidth="1.2" strokeLinecap="round">
          <path d="M6 60C6 30 30 6 60 6" strokeOpacity="0.75" />
          <path d="M14 60C14 36 36 14 60 14" strokeOpacity="0.4" />
          <path d="M46 12c-8 5-18 5-27 0 7-7 19-9 27 0z" fill="#e2c68a" fillOpacity="0.16" stroke="none" />
          <path d="M12 46c5-8 5-18 0-27-7 7-9 19 0 27z" fill="#e2c68a" fillOpacity="0.16" stroke="none" />
          <circle cx="7" cy="7" r="2" fill="#f2e3bd" fillOpacity="0.7" stroke="none" />
          <path d="M6 78c0 6 4 10 10 10M60 6c6 0 10 4 10 10" strokeOpacity="0.35" />
        </g>
      </svg>
      <svg
        className="absolute right-0 top-0 z-0"
        width="118"
        height="118"
        viewBox="0 0 118 118"
        style={{ opacity: 0.6, transform: "scaleX(-1)" }}
      >
        <g fill="none" stroke="#e2c68a" strokeWidth="1.2" strokeLinecap="round">
          <path d="M6 60C6 30 30 6 60 6" strokeOpacity="0.75" />
          <path d="M14 60C14 36 36 14 60 14" strokeOpacity="0.4" />
          <path d="M46 12c-8 5-18 5-27 0 7-7 19-9 27 0z" fill="#e2c68a" fillOpacity="0.16" stroke="none" />
          <path d="M12 46c5-8 5-18 0-27-7 7-9 19 0 27z" fill="#e2c68a" fillOpacity="0.16" stroke="none" />
          <circle cx="7" cy="7" r="2" fill="#f2e3bd" fillOpacity="0.7" stroke="none" />
        </g>
      </svg>

      {flies.map((fly, index) => (
        <span
          key={index}
          className="firefly"
          style={{
            top: fly.top,
            left: fly.left,
            animationDelay: fly.delay,
            animationDuration: `${8 + (index % 5) * 1.7}s`,
            width: `${3 + (index % 3)}px`,
            height: `${3 + (index % 3)}px`,
            transform: `scale(${fly.scale})`,
          }}
        />
      ))}
    </div>
  );
}
