import heroLayer from "@/assets/images/layers/hero.jpg";
import codeLayer from "@/assets/images/layers/code.jpg";
import quantumLayer from "@/assets/images/layers/quantum.jpg";
import corridorLayer from "@/assets/images/layers/corridor.jpg";
import arrayLayer from "@/assets/images/layers/array.jpg";
import nebulaLayer from "@/assets/images/layers/nebula.jpg";
import quantum from "@/assets/images/quantum.jpg";
import nebula from "@/assets/images/nebula.jpg";
import corridor from "@/assets/images/corridor.jpg";
import array from "@/assets/images/array.jpg";
import blackboard from "@/assets/images/blackboard.jpg";
import code from "@/assets/images/code.jpg";
import hero from "@/assets/images/hero.jpg";
import racks from "@/assets/images/racks.jpg";

export const img = {
  array,
  corridor,
  nebula,
  quantum,
  blackboard,
  code,
  hero,
  racks,
};

/* All photographs come from Wikimedia Commons. CC BY and CC BY-SA require this attribution. */
export const credits: { what: string; who: string; license: string; href: string }[] = [
  { what: "Very Large Array, New Mexico", who: "CGP Grey", license: "CC BY 2.0", href: "https://commons.wikimedia.org/wiki/File%3AVery_Large_Array_--_New_Mexico%2C_U.S.A._--_2009-08.jpg" },
  { what: "Racks, Amravati Data Center", who: "PiDatacenters", license: "CC BY-SA 4.0", href: "https://commons.wikimedia.org/wiki/File%3ARacks_Amravati_Data_Center.jpg" },
  { what: "Tarantula Nebula by JWST", who: "NASA, ESA, CSA, STScI", license: "Public domain", href: "https://commons.wikimedia.org/wiki/File%3ATarantula_Nebula_by_JWST.jpg" },
  { what: "IBM Quantum System One", who: "OJB Quantum", license: "CC BY 4.0", href: "https://commons.wikimedia.org/wiki/File%3AIBM_Quantum_System_One.jpg" },
  { what: "Clouds over Southeast Asia, from the ISS", who: "NASA JSC", license: "Public domain", href: "https://commons.wikimedia.org/wiki/File%3AA_Southeast_Asian_sunrise_casts_long_shadows_behind_clouds_%28iss072e742575%29.jpg" },
  { what: "Code on computer monitor", who: "Markus Spiske", license: "CC0", href: "https://commons.wikimedia.org/wiki/File%3ACode_on_computer_monitor_%28Unsplash%29.jpg" },
  { what: "Nuclear physics, Trieste", who: "Dominique Roger / UNESCO", license: "CC BY-SA 3.0 IGO", href: "https://commons.wikimedia.org/wiki/File%3ANuclear_physics%2C_Trieste_-_UNESCO_-_PHOTO0000001737_0001.tiff" },
  { what: "Rear of rack at NERSC", who: "Derrick Coetzee", license: "CC0", href: "https://commons.wikimedia.org/wiki/File%3ARear_of_rack_at_NERSC_data_center_-_closeup.jpg" },
];

/* Small, pre-tinted copies for the exploded layers, so the browser never filters them live. */
export const layerImg = {
  hero: heroLayer,
  code: codeLayer,
  quantum: quantumLayer,
  corridor: corridorLayer,
  array: arrayLayer,
  nebula: nebulaLayer,
};
