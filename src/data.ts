export type Piece = {
  id: string;
  name: string;
  kind: string;
  type: "ring" | "band" | "earring";
  note: string;
  hero: string;
  side: string;
  carat: string;
  metal: string;
};

const shot = (id: string, view: "hero" | "side") => `/images/pieces/${id}-${view}.webp`;

export const pieces: Piece[] = [
  { id: "01", name: "Radiant Solitaire", kind: "Radiant cut solitaire ring", type: "ring", note: "A long radiant cut stone held by four claws, with a hidden halo under the stone and small diamonds along the band.", hero: shot("01", "hero"), side: shot("01", "side"), carat: "1.50 CT", metal: "18K White Gold" },
  { id: "02", name: "Oval Halo Bridal Set", kind: "Oval halo ring with a matching band", type: "ring", note: "An oval centre stone framed by a ring of small diamonds, worn with a diamond band that sits flush beside it.", hero: shot("02", "hero"), side: shot("02", "side"), carat: "1.20 CT", metal: "18K White Gold" },
  { id: "03", name: "Rose Gold Square Solitaire", kind: "Square cut solitaire in rose gold", type: "ring", note: "A square cut stone on four claws, set on a slim, plain rose gold band.", hero: shot("03", "hero"), side: shot("03", "side"), carat: "1.00 CT", metal: "18K Rose Gold" },
  { id: "04", name: "Rainbow Sapphire Oval", kind: "Oval ring with a halo of coloured sapphires", type: "ring", note: "An oval diamond inside a halo of white diamonds and an outer ring of sapphires running through the colours.", hero: shot("04", "hero"), side: shot("04", "side"), carat: "1.10 CT", metal: "18K White Gold" },
  { id: "05", name: "Cluster Ring", kind: "Diamond cluster ring", type: "ring", note: "A round centre stone surrounded by a ring of diamonds, so the whole head reads as one large stone.", hero: shot("05", "hero"), side: shot("05", "side"), carat: "0.90 CT", metal: "18K White Gold" },
  { id: "06", name: "Eternity Band", kind: "Diamond eternity band", type: "band", note: "Round diamonds set the whole way around the band.", hero: shot("06", "hero"), side: shot("06", "side"), carat: "1.80 CT", metal: "18K White Gold" },
  { id: "07", name: "Yellow Pear Drops", kind: "Yellow pear drop earrings", type: "earring", note: "Yellow pear shaped stones in a halo of small diamonds, hanging from a short line of diamonds.", hero: shot("07", "hero"), side: shot("07", "side"), carat: "2.40 CT", metal: "18K Yellow Gold" },
  { id: "08", name: "Yellow Emerald Cut", kind: "Yellow emerald cut ring", type: "ring", note: "A yellow emerald cut stone with pear shaped diamonds fanned out on either side.", hero: shot("08", "hero"), side: shot("08", "side"), carat: "1.30 CT", metal: "18K Yellow Gold" },
  { id: "09", name: "Yellow Radiant", kind: "Yellow radiant ring with a split band", type: "ring", note: "A yellow radiant cut stone in a thin yellow halo, on a band that splits into two rows of diamonds.", hero: shot("09", "hero"), side: shot("09", "side"), carat: "1.25 CT", metal: "18K Yellow Gold" },
  { id: "10", name: "Green Cushion Halo", kind: "Green cushion ring with a pink halo", type: "ring", note: "A green cushion cut stone inside a halo of pink stones and a second halo of white diamonds, with a triangle cut diamond on each side.", hero: shot("10", "hero"), side: shot("10", "side"), carat: "1.40 CT", metal: "18K White Gold" },
  { id: "11", name: "Peridot Flower", kind: "Peridot and blue topaz flower ring", type: "ring", note: "A round peridot at the centre of a flower of blue topaz petals, with small yellow stones between them.", hero: shot("11", "hero"), side: shot("11", "side"), carat: "1.15 CT", metal: "18K Yellow Gold" },
  { id: "12", name: "Eternity Pair", kind: "White and yellow eternity bands", type: "band", note: "Two eternity bands, one in white metal and one in yellow, each set all the way round.", hero: shot("12", "hero"), side: shot("12", "side"), carat: "2.20 CT", metal: "18K White and Yellow Gold" },
  { id: "13", name: "Yellow Pavé Dome", kind: "Yellow centre stone on a pavé dome band", type: "ring", note: "A yellow oval stone set into a wide domed band covered in small diamonds.", hero: shot("13", "hero"), side: shot("13", "side"), carat: "1.35 CT", metal: "18K Yellow Gold" },
];

export const collections = {
  rings: { title: "Rings", line: "Solitaires, halos and coloured stones.", type: "ring" as const },
  bands: { title: "Bands", line: "Eternity bands, set with diamonds all the way round.", type: "band" as const },
  earrings: { title: "Earrings", line: "Yellow pear drops in a halo of diamonds.", type: "earring" as const },
};

export function pieceById(id: string | undefined) {
  return pieces.find((p) => p.id === id);
}

export const WA_PHONE = "918444833573";

export function waLink(text: string) {
  return `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`;
}

export type ElaraReply = { text: string; href?: string; label?: string };

export function replyTo(question: string): ElaraReply {
  const q = question.toLowerCase();
  const piece = pieces.find((p) => q.includes(p.name.toLowerCase()));
  if (piece) {
    return {
      text: `${piece.name} is a ${piece.kind.toLowerCase()}. ${piece.note} Prices and availability are confirmed by Lotus.`,
      href: `/piece/${piece.id}`,
      label: `View ${piece.name}`,
    };
  }
  if (/four c|4cs|4 cs|grading|clarity|carat/.test(q) || /\bcut\b/.test(q) || /colour|color/.test(q)) {
    return {
      text: "Diamonds are graded by the four Cs. Cut is how well the facets return light. Colour runs from D, colourless, down the alphabet. Clarity is how free the stone is of tiny marks. Carat is weight, not size: one carat is 0.2 grams.",
      href: "/certificates",
      label: "Read the four Cs",
    };
  }
  if (/care|clean|polish/.test(q)) {
    return {
      text: "Wash a piece in warm water with a drop of mild soap and a soft brush. Rinse it, then dry it with a lint-free cloth. Take rings off for sport, the gym and gardening. Avoid harsh chemicals and ultrasonic cleaners unless Lotus has said the piece can take them.",
      href: "/certificates#care",
      label: "Jewellery care",
    };
  }
  if (/store|storage|box|pouch/.test(q)) {
    return {
      text: "Keep each piece in its own pouch or a lined compartment. Diamonds are hard enough to scratch gold and softer stones if they are left together. A cool, dry place is enough. The bathroom is not.",
      href: "/certificates#storage",
      label: "Storage tips",
    };
  }
  if (/certif|paper|grading report/.test(q)) {
    return {
      text: "Every stone arrives with its papers. The certificate records the cut, colour, clarity and carat, so you know exactly what you are holding. Lotus confirms the details with you at a consultation.",
      href: "/certificates#certification",
      label: "Certificates",
    };
  }
  if (/consult|appoint|visit|book|private/.test(q)) {
    return {
      text: "A private consultation is in person or on a video call. Tell Lotus your name, what you are looking for, and a day that suits you. We reply on WhatsApp to set the time. You can see any piece before you decide.",
      href: "/consult",
      label: "Request a consultation",
    };
  }
  if (/earring/.test(q)) {
    return {
      text: "The earring in the collection is Yellow Pear Drops: yellow pear shaped stones in a halo of small diamonds.",
      href: "/earrings",
      label: "See the earrings",
    };
  }
  if (/band|eternity/.test(q)) {
    return {
      text: "The bands are eternity bands, set with diamonds all the way round. There is a single Eternity Band, and the Eternity Pair in white and yellow metal.",
      href: "/bands",
      label: "See the bands",
    };
  }
  if (/ring/.test(q)) {
    return {
      text: "The ring collection includes solitaires, halos and coloured stones, from the Radiant Solitaire to the Green Cushion Halo and the Yellow Pavé Dome. I can tell you about any of them by name.",
      href: "/rings",
      label: "See the rings",
    };
  }
  return {
    text: "I can tell you about any piece on this site, the four Cs, caring for jewellery, or how a private consultation works. If a detail is not on the site, I will leave it for Lotus.",
    href: waLink("Hello, I would like to know more about Lotus."),
    label: "Continue on WhatsApp",
  };
}
