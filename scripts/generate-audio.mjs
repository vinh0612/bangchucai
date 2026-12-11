import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const audioDir = path.join(root, 'audio');
const speechKey = process.env.SPEECH_KEY;
const speechRegion = process.env.SPEECH_REGION;

if (!speechKey || !speechRegion) {
  console.error('Thiếu SPEECH_KEY hoặc SPEECH_REGION. Hãy đặt hai biến môi trường theo README_AUDIO.md rồi chạy lại.');
  process.exit(1);
}

const letters = {
  a: 'a', 'ă': 'á', 'â': 'ớ', b: 'bờ', c: 'cờ', d: 'dờ', 'đ': 'đờ',
  e: 'e', 'ê': 'ê', g: 'gờ', h: 'hờ', i: 'i ngắn', k: 'ca', l: 'lờ',
  m: 'mờ', n: 'nờ', o: 'o', 'ô': 'ô', 'ơ': 'ơ', p: 'pờ', q: 'quy',
  r: 'rờ', s: 'sờ', t: 'tờ', u: 'u', 'ư': 'ư', v: 'vờ', x: 'xờ', y: 'y dài'
};

const clearPromptByLetter = {
  c: 'Hãy tìm chữ cờ.',
  g: 'Hãy tìm chữ gờ.',
  p: 'Hãy tìm chữ p phở.',
  r: 'Hãy tìm chữ r.',
  x: 'Hãy tìm chữ xờ.'
};

const prompts = Object.entries(letters).map(([letter, spoken], index) => ({
  key: `prompt_${index + 1}`,
  text: clearPromptByLetter[letter] || `Hãy tìm chữ ${spoken}.`,
  rate: '58%',
  pitch: '+3%'
}));

const correctedPromptsOnly = process.argv.includes('--corrected-prompts');
const selectedPrompts = correctedPromptsOnly
  ? prompts.filter(({ key }) => key === 'prompt_5')
  : prompts;

const praises = [
  'Giỏi quá! Con làm đúng rồi!',
  'Tuyệt vời! Con tìm chính xác rồi!',
  'Hoan hô! Con làm tốt lắm!',
  'Chúc mừng con! Thật tuyệt!',
  'Chính xác! Con giỏi quá!'
].map((text, index) => ({
  key: `praise_${index + 1}`,
  text,
  rate: '58%',
  pitch: '+5%'
}));

const messages = [
  { key: 'try_again', text: 'Thử lại nhé!', rate: '58%', pitch: '+3%' },
  { key: 'finish_perfect', text: 'Bạn tìm chữ rất giỏi!', rate: '58%', pitch: '+5%' },
  { key: 'finish_practice', text: 'Hãy chơi lại để tìm thêm nhiều chữ hơn nhé!', rate: '58%', pitch: '+3%' }
];

const entries = correctedPromptsOnly ? selectedPrompts : [...prompts, ...praises, ...messages];
const endpoint = `https://${speechRegion}.tts.speech.microsoft.com/cognitiveservices/v1`;

function escapeXml(value) {
  return value.replace(/[<>&"']/g, (char) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
  })[char]);
}

function toSsml(entry) {
  const sentences = entry.text.match(/[^.!?]+[.!?]*/g) || [entry.text];
  const spokenText = sentences.map((sentence, index) => {
    let content = escapeXml(sentence.trim());
    if (entry.key === 'prompt_5') {
      content = content.replace(
        'chữ cờ',
        'chữ<break time="80ms"/> <sub alias="kờ">cờ</sub>'
      );
    }
    return `<s>${content}</s>${index < sentences.length - 1 ? '<break time="420ms"/>' : ''}`;
  }).join('');
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="vi-VN"><voice name="vi-VN-HoaiMyNeural"><prosody rate="${entry.rate}" pitch="${entry.pitch}">${spokenText}</prosody></voice></speak>`;
}

await fs.mkdir(audioDir, { recursive: true });
for (const entry of entries) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': speechKey,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'BangChuCai-AudioBuilder'
    },
    body: toSsml(entry)
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Azure TTS lỗi ${response.status} ở ${entry.key}: ${detail.slice(0, 400)}`);
  }

  const output = path.join(audioDir, `${entry.key}.mp3`);
  await fs.writeFile(output, Buffer.from(await response.arrayBuffer()));
  console.log(`Đã tạo audio/${entry.key}.mp3`);
}

console.log(`Hoàn tất ${entries.length} tệp giọng đọc tiếng Việt.`);


