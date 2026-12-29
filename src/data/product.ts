import heroBottleImg from '../assets/images/onda_hero_bottle_1798557642346.jpg';
import showcaseStudioImg from '../assets/images/onda_showcase_studio_1798557642654.jpg';
import showcaseCoastalImg from '../assets/images/onda_showcase_coastal_1798557643068.jpg';
import showcaseDeskImg from '../assets/images/onda_showcase_desk_1798557643274.jpg';
import thermalColdImg from '../assets/images/onda_thermal_cold_1798557643533.jpg';
import thermalHotImg from '../assets/images/onda_thermal_hot_1798557644777.jpg';

export type FinishId = 'cobalt' | 'bone' | 'obsidian';
export type SizeLabel = '500 ml' | '700 ml' | '1.0 L';

export interface BagItem {
  finish: FinishId;
  size: SizeLabel;
  price: number;
  qty: number;
}

export interface FinishMeta {
  name: string;
  dot: string;
}

export interface SizeOption {
  size: SizeLabel;
  price: number;
  scale: number;
  weight: string;
  height: string;
  diameter: string;
}

export interface ShowcaseStage {
  id: string;
  src: string;
  alt: string;
  title: string;
  sub: string;
}

export interface NavItem {
  href: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '#showcase', label: 'Scenes' },
  { href: '#thermal', label: 'Thermal' },
  { href: '#craft', label: 'Specs' },
  { href: '#order', label: 'Shop' },
];

export const HERO_BOTTLE_SRC = heroBottleImg;
export const THERMAL_COLD_SRC = thermalColdImg;
export const THERMAL_HOT_SRC = thermalHotImg;

export const FINISH_META: Record<FinishId, FinishMeta> = {
  cobalt: { name: 'Deep Cobalt', dot: '#184A86' },
  bone: { name: 'Chalk Bone', dot: '#D2D7DF' },
  obsidian: { name: 'Matte Obsidian', dot: '#1A2029' },
};

export const FINISH_KEYS: FinishId[] = ['cobalt', 'bone', 'obsidian'];

export const SIZE_OPTIONS: SizeOption[] = [
  {
    size: '500 ml',
    price: 1000,
    scale: 0.94,
    weight: '285 g',
    height: '228 mm',
    diameter: '72 mm',
  },
  {
    size: '700 ml',
    price: 1500,
    scale: 1.0,
    weight: '340 g',
    height: '254 mm',
    diameter: '76 mm',
  },
  {
    size: '1.0 L',
    price: 2000,
    scale: 1.06,
    weight: '410 g',
    height: '282 mm',
    diameter: '82 mm',
  },
];

export const SHOWCASE_STAGES: ShowcaseStage[] = [
  {
    id: 'studio',
    src: showcaseStudioImg,
    alt: 'Onda Vessel in Deep Cobalt titanium standing on a pale travertine gallery plinth with sunlit water caustics',
    title: 'Deep Cobalt Finish',
    sub: 'Bead-blasted Grade-1 titanium with zero gloss glare',
  },
  {
    id: 'coastal',
    src: showcaseCoastalImg,
    alt: 'Onda Vessel resting on wet dark volcanic coastal basalt overlooking calm deep navy ocean water at twilight',
    title: 'Salt & Storm Ready',
    sub: 'Naturally corrosion-proof titanium sealed for open coastlines',
  },
  {
    id: 'desk',
    src: showcaseDeskImg,
    alt: 'Onda Vessel on a pale oak and honed slate studio desk beside a ceramic cup and linen notebook',
    title: 'Quiet Daily Form',
    sub: 'Unbranded silhouette designed to live on your desk and pack',
  },
];

export const TECHNICAL_SPECS = [
  { label: 'Core Material', value: 'Grade-1 pure titanium' },
  { label: 'Thermal Core', value: 'Copper-lined vacuum cavity' },
  { label: 'Cold Rating', value: 'Up to 28 hours at 3°C' },
  { label: 'Heat Rating', value: 'Up to 14 hours at 88°C' },
  { label: 'Cap Design', value: 'CNC knurled steel flat disc' },
  { label: 'Taste Neutrality', value: 'Zero metallic aftertaste' },
  { label: 'Exterior Finish', value: 'Ceramic matte powder coat' },
  { label: 'Guarantee', value: 'Lifetime structural warranty' },
];
