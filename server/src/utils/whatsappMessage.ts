interface PerfumeLine {
  code: string;
  spectraName: string;
  inspiredBy: string;
}

interface MessageInput {
  name: string;
  perfumes: PerfumeLine[];
  answers?: { family: string; gender: string; occasion: string };
  note?: string;
}

export const buildWhatsAppMessage = ({ name, perfumes, answers, note }: MessageInput): string => {
  const lines = [`Hello, I'm ${name}. I found you through the SpectraGuide catalog.`];

  if (perfumes.length > 0) {
    lines.push('', "I'm interested in:");
    perfumes.forEach((p) => lines.push(`- ${p.code} ${p.spectraName} (${p.inspiredBy})`));
  }
  if (answers) {
    lines.push('', `My scent quiz result: ${answers.family}, ${answers.gender}, ${answers.occasion}`);
  }
  if (note) {
    lines.push('', note);
  }
  if (perfumes.length === 0 && !answers && !note) {
    lines.push('', 'Could you help me choose an 18ml scent?');
  }
  return lines.join('\n');
};
