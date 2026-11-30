import type { ReactNode } from "react";

export type StoryRole = "asha" | "ravi" | "kabir";
export type StoryPose = "think" | "tap" | "wait" | "happy" | "worried" | "explain";

const people = {
  asha: { name: "Asha", role: "Shopper", skin: "#bd825d", shirt: "#087f83", hair: "#31243a" },
  ravi: { name: "Ravi", role: "Frontend engineer", skin: "#c78d65", shirt: "#5265ab", hair: "#302b32" },
  kabir: { name: "Kabir", role: "Shopper", skin: "#a96b4e", shirt: "#b15c36", hair: "#242b38" },
};

// An original, stylized 2D character at a desk. Only meaningful gestures are animated.
export function StoryPerson({ person, pose }: { person: StoryRole; pose: StoryPose }) {
  const character = people[person];
  const happy = pose === "happy";
  const worried = pose === "worried" || pose === "wait";
  const longHair = person === "asha";
  return (
    <svg
      className="story-person"
      viewBox="0 0 144 126"
      data-pose={pose}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="72" cy="117" rx="61" ry="6" fill="#26354c" opacity=".13" />
      <rect x="14" y="59" width="44" height="55" rx="11" fill="#7790a7" />
      <path d="M43 79v33M61 109v8" stroke="#526779" strokeWidth="5" strokeLinecap="round" />
      {longHair && (
        <path
          d="M30 28Q30 7 51 7Q74 7 77 31L79 70Q63 79 27 71Z"
          fill={character.hair}
        />
      )}
      <path
        d="M21 114L24 87Q26 73 42 68L52 65L63 68Q78 74 82 93L86 114Z"
        fill={character.shirt}
      />
      <path d="M44 55H60V72Q52 82 44 72Z" fill={character.skin} />
      <g className="story-head">
        <ellipse cx="29" cy="43" rx="5" ry="7" fill={character.skin} />
        <ellipse cx="72" cy="43" rx="5" ry="7" fill={character.skin} />
        <path
          d="M30 29Q30 13 51 13Q72 13 72 29V46Q70 61 59 65Q51 69 43 65Q30 59 30 43Z"
          fill={character.skin}
        />
        <path
          d="M28 33Q23 8 49 6Q72 4 77 28L71 36L66 23Q48 32 33 25L32 39Z"
          fill={character.hair}
        />
        <path d="M51 40L48 49L53 50" fill="none" stroke="#7c4938" strokeLinecap="round" />
        <circle cx="40" cy="40" r="2" fill="#292733" />
        <circle cx="61" cy="40" r="2" fill="#292733" />
        <path
          d={worried ? "M35 35L44 32M56 32L65 35" : "M35 34H44M56 34H65"}
          fill="none"
          stroke={character.hair}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={happy ? "M44 54Q51 63 58 54" : worried ? "M44 57Q51 51 58 57" : "M45 55H57"}
          fill="none"
          stroke="#713e36"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M26 81Q21 85 24 98L38 112L45 107L34 91"
        fill={character.skin}
        stroke={character.shirt}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g className="story-arm">
        <path
          d="M72 83Q79 86 81 94L95 101L92 108L74 103L64 89"
          fill={character.skin}
          stroke={character.shirt}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <ellipse cx="95" cy="104" rx="8" ry="5" fill={character.skin} />
      </g>
      <path d="M6 112H139V118H6Z" fill="#9d7656" />
      <path d="M12 118V124M130 118V124" stroke="#795d47" strokeWidth="5" />
      <path d="M94 78H133L123 108H84Z" fill="#26374e" stroke="#1c2b3c" strokeWidth="2" />
      <path d="M83 108H124L134 112H71Z" fill="#536a85" />
      <rect x="104" y="89" width="9" height="7" rx="2" fill="#7bc7bd" />
      {happy && <path d="M130 63L133 68L140 58" stroke="#087f83" strokeWidth="3" fill="none" />}
      {worried && <path d="M120 58V67M120 71V72" stroke="#b15c36" strokeWidth="3" />}
    </svg>
  );
}

export function StoryBeat({
  person,
  pose,
  quote,
  children,
}: {
  person: StoryRole;
  pose: StoryPose;
  quote: string;
  children?: ReactNode;
}) {
  const character = people[person];
  return (
    <div className="story-beat">
      <StoryPerson key={pose + quote} person={person} pose={pose} />
      <div className="story-dialogue">
        <span className="story-name">{character.name}</span>
        <span className="core-small core-muted">{character.role}</span>
        <strong>{quote}</strong>
        {children}
      </div>
    </div>
  );
}
