import {
  BrainCircuit,
  Cpu,
  HeartPulse,
  Landmark,
  Languages,
  Leaf,
  MessageSquareCode,
  ScanEye,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const ICON_MAP = {
  heartPulse: HeartPulse,
  scanEye: ScanEye,
  scan: ScanEye,
  messageSquareCode: MessageSquareCode,
  chat: MessageSquareCode,
  shieldCheck: ShieldCheck,
  brainCircuit: BrainCircuit,
  cpu: Cpu,
  chip: Cpu,
  landmark: Landmark,
  leaf: Leaf,
  languages: Languages,
};

export default function DynamicIcon({ name, size = 20, className = "" }) {
  const Cmp = ICON_MAP[name] || Sparkles;
  return <Cmp size={size} className={className} />;
}
