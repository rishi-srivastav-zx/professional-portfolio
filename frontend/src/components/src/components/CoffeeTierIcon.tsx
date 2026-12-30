import type {CoffeeTier} from '../config/upi';

interface CoffeeTierIconProps {
  type: CoffeeTier['icon'];
  selected?: boolean;
}

/**
 * Crisp monochrome editorial line-art icons for each coffee treat row.
 */
export function CoffeeTierIcon({type, selected = false}: CoffeeTierIconProps) {
  const stroke = selected ? '#0F0F0E' : '#5F5F5B';
  const fill = selected ? '#0F0F0E' : 'none';
  const detail = selected ? '#ECECE9' : 'none';

  if (type === 'little') {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M11 7.2C10.5 6.1 11.4 5.3 11 4.2" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
        <path d="M15 7.2C14.5 6.1 15.4 5.3 15 4.2" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
        <path
          d="M6.5 11H19.5V16.5C19.5 19.8137 16.8137 22.5 13.5 22.5H12.5C9.18629 22.5 6.5 19.8137 6.5 16.5V11Z"
          fill={detail}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 12.8H21C22.3807 12.8 23.5 13.9193 23.5 15.3C23.5 16.6807 22.3807 17.8 21 17.8H19.5"
          stroke={stroke}
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path d="M5 24H21" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'break') {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M10 6.8C9.5 5.6 10.5 4.8 10 3.7" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
        <path d="M13.5 6.2C13 5 14 4.2 13.5 3.1" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
        <path d="M17 6.8C16.5 5.6 17.5 4.8 17 3.7" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
        <path
          d="M6 10H20V16.5C20 19.8137 17.3137 22.5 14 22.5H12C8.68629 22.5 6 19.8137 6 16.5V10Z"
          fill={detail}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M20 11.8H21.6C22.9807 11.8 24.1 12.9193 24.1 14.3C24.1 15.6807 22.9807 16.8 21.6 16.8H20"
          stroke={stroke}
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path d="M4.5 23.8C8.5 25 17.5 25 21.5 23.8" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'espresso') {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path
          d="M7 11H19V17C19 19.7614 16.7614 22 14 22H12C9.23858 22 7 19.7614 7 17V11Z"
          fill={detail}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M19 12.8H20.5C21.715 12.8 22.7 13.785 22.7 15C22.7 16.215 21.715 17.2 20.5 17.2H19"
          stroke={stroke}
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <path d="M7.5 15.2H18.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
        {/* Two minimal beans above */}
        <ellipse cx="10.5" cy="7" rx="2.2" ry="1.45" transform="rotate(-24 10.5 7)" fill={fill} stroke={stroke} strokeWidth="1.1" />
        <ellipse cx="17" cy="6.6" rx="2.2" ry="1.45" transform="rotate(20 17 6.6)" fill={fill} stroke={stroke} strokeWidth="1.1" />
        <path d="M5 24H21" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M9.5 7.2C9 6.2 9.9 5.4 9.5 4.3" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
      <path d="M13 6.8C12.5 5.8 13.4 5 13 3.9" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
      <path
        d="M5 10.5H16.5V16.8C16.5 19.6719 14.1719 22 11.3 22H10.2C7.32812 22 5 19.6719 5 16.8V10.5Z"
        fill={detail}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Minimal cookie */}
      <circle cx="21" cy="19" r="4.3" fill={selected ? '#ECECE9' : '#FFFFFF'} stroke={stroke} strokeWidth="1.5" />
      <circle cx="19.8" cy="17.8" r="0.75" fill={stroke} />
      <circle cx="22.3" cy="18.6" r="0.75" fill={stroke} />
      <circle cx="20.4" cy="20.6" r="0.75" fill={stroke} />
      <path d="M3.8 24H24" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" />
    </svg>
  );
}
