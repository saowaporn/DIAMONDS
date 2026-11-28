import { ContentBlock } from './content-models';

// Transcribed from the imported article images. Preserve each language's source wording.
const tables: Record<string, Record<number, string[][]>> = {
  th: {
    2: [
      ['รายละเอียด', 'เพชรแลป', 'เพชรธรรมชาติ'],
      ['วัสดุ', 'คาร์บอนแท้', 'คาร์บอนแท้'],
      ['โครงสร้างผลึก', 'แบบเดียวกัน (Cubic)', 'แบบเดียวกัน (Cubic)'],
      ['ความแข็ง', '10 (บน Mohs Scale)', '10 (บน Mohs Scale)'],
      ['รูปลักษณ์', 'แยกไม่ออกด้วยตาเปล่า', '-'],
      ['ใบเซอร์', 'มีจาก GIA, IGI, HRD', 'มีจาก GIA, IGI, HRD'],
      ['แหล่งกำเนิด', 'สร้างในห้องแล็บ', 'เกิดตามธรรมชาติใต้พื้นโลก'],
    ],
    3: [
      ['รายการ', 'เพชรธรรมชาติ', 'เพชร Lab-grown'],
      ['เพชรแท้', '✓ ใช่', '✓ ใช่'],
      ['เกิดตามธรรมชาติ', '✓ ใช่', '✕ ไม่ใช่'],
      ['โครงสร้างเคมีเหมือนกัน', '✓ ใช่', '✓ ใช่'],
      ['แยกด้วยตาเปล่าไม่ได้', '✓ ใช่', '✓ ใช่'],
      ['ใบเซอร์', '✓ มี', '✓ มี'],
      ['ราคา', '✕ สูงกว่า', '✓ ถูกกว่า'],
      ['ผลกระทบสิ่งแวดล้อม', '✕ มี', '✓ น้อยมาก'],
      ['ปลอดภัยทางจริยธรรม', '✕ ไม่เสมอไป', '✓ ใช่'],
    ],
    4: [
      ['หัวข้อเปรียบเทียบ', 'GIA', 'IGI'],
      ['ชื่อเต็ม', 'Gemological Institute of America', 'International Gemological Institute'],
      ['ก่อตั้งเมื่อ', 'ปี 1931 (USA)', 'ปี 1975 (เบลเยียม)'],
      ['ความน่าเชื่อถือ', 'สูงที่สุด เป็นมาตรฐานโลก', 'น่าเชื่อถือในเชิงพาณิชย์สูง'],
      ['ความเข้มงวดในการจัดเกรด', 'เข้มงวดมาก', 'ผ่อนปรนเล็กน้อย (บางกรณีอาจให้เกรดสูงกว่า GIA)'],
      ['นิยมใช้กับ', 'เพชรราคาแพง, ลงทุน, น้ำหนักมาก', 'เพชรแฟชั่น, เพชรแลป, เพชรขนาดกลาง'],
      ['ออกใบเซอร์ให้ Lab-Grown?', '✓ ใช่ (มีระบุว่า Lab-Grown)', '✓ ใช่ (ละเอียด ชัดเจน)'],
      ['ฟีเจอร์ของใบเซอร์', 'มี QR Code, รายละเอียด 4Cs ชัดเจน', 'มีภาพเพชรในใบเซอร์ (บางแบบ)'],
      ['หัวข้อเปรียบเทียบ', 'GIA', 'IGI'],
    ],
    8: [
      ['ระดับ', 'คำเต็ม', 'ความหมาย'],
      ['FL', 'Flawless', 'ไม่มีตำหนิหรือรอยใด ๆ แม้ใช้กล้องขยาย 10 เท่า (หายากมาก)'],
      ['IF', 'Internally Flawless', 'ไม่มีตำหนิภายใน มีเพียงรอยผิวเล็กน้อยเท่านั้น'],
      ['VVS1 / VVS2', 'Very Very Slightly Included', 'มีตำหนิเล็กมาก มองไม่เห็นด้วยตาเปล่า ต้องใช้กล้องขยาย'],
      ['VS1 / VS2', 'Very Slightly Included', 'มีตำหนิน้อย มองเห็นได้ยากมากด้วยกล้องขยาย'],
      ['SI1 / SI2', 'Slightly Included', 'มีตำหนิเล็ก ๆ ที่อาจเริ่มเห็นได้ด้วยตาเปล่า (ในบางกรณี)'],
      ['I1 / I2 / I3', 'Included', 'มีตำหนิชัดเจน มองเห็นได้ด้วยตาเปล่า อาจมีผลต่อความใสและความแข็งแรง'],
    ],
    11: [
      ['รูปทรง', 'ลักษณะ', 'จุดเด่น'],
      ['Round (กลม)', 'คลาสสิกที่สุด', 'เปล่งประกายมากที่สุด สวยตลอดกาล'],
      ['Princess (สี่เหลี่ยมจัตุรัส)', 'คม หรูหรา', 'ทันสมัยและเป็นทางการ'],
      ['Cushion (หมอน)', 'มุมโค้งมน', 'หวานและวินเทจ'],
      ['Oval (วงรี)', 'เรียวยาว', 'ทำให้นิ้วดูยาวขึ้น'],
      ['Emerald (เหลี่ยมผืนผ้า)', 'หน้าตัดชัด', 'หรูหรา โชว์ความใสของเพชร'],
      ['Pear (น้ำตา)', 'ครึ่งกลม ครึ่งแหลม', 'อ่อนหวาน + โดดเด่น'],
      ['Marquise (เรือใบ)', 'ปลายแหลมสองด้าน', 'เพิ่มความยาวนิ้ว ดูเรียว'],
      ['Heart (หัวใจ)', 'โรแมนติก', 'สื่อถึงความรักโดยตรง'],
      ['Radiant', 'คล้าย emerald + เปล่งประกายสูง', 'ผสมความคมและไฟเพชร'],
      ['Asscher', 'ทรงสี่เหลี่ยมคล้าย emerald', 'ลึก หรู วินเทจ'],
    ],
  },
  en: {
    2: [
      ['Feature', 'Lab-Grown Diamond', 'Natural Diamond'],
      ['Chemical Composition', 'Pure Carbon', 'Pure Carbon'],
      ['Crystal Structure', 'Cubic (same as natural)', 'Cubic'],
      ['Hardness', '10 on Mohs Scale', '10 on Mohs Scale'],
      ['Visual Appearance', 'Identical to the naked eye', 'Identical'],
      ['Certification', 'GIA, IGI, HRD available', 'GIA, IGI, HRD available'],
      ['Origin', 'Lab-created', 'Earth-mined'],
    ],
    3: [
      ['Feature', 'Natural Diamond', 'Lab-Grown Diamond'],
      ['Real Diamond', '✓ Yes', '✓ Yes'],
      ['Formed Naturally', '✓ Yes', '✕ No'],
      ['Chemically Identical', '✓ Yes', '✓ Yes'],
      ['Visually Indistinguishable', '✓ Yes', '✓ Yes'],
      ['Certified', '✓ Yes', '✓ Yes'],
      ['Lower Price', '✕ No', '✓ Yes'],
      ['Ethical Sourcing', '✕ Not always', '✓ Yes'],
      ['Eco-Friendly', '✕ Not inherently', '✓ Yes'],
    ],
    4: [
      ['Feature', 'GIA (USA)', 'IGI (Global)', 'HRD (Belgium)'],
      ['Full Name', 'Gemological Institute of America', 'International Gemological Institute', 'Hoge Raad voor Diamant'],
      ['Founded', '1931', '1975', '1976'],
      ['Reputation', 'Highest; gold standard in grading', 'Strong commercial presence', 'Respected in Europe'],
      ['Grading Strictness', 'Very strict and consistent', 'Slightly more lenient than GIA (sometimes higher grades)', 'Similar to IGI'],
      ['Commonly Used For', 'High-value diamonds, investment-grade', 'Fashion diamonds, lab-grown, mid-tier stones', 'European retail & diamond manufacturers'],
      ['Certifies Lab-Grown?', '✓ Yes – clearly marked', '✓ Yes – detailed and specific', '✓ Yes'],
      ['Certificate Features', 'QR code, clear 4Cs, laser inscription', 'May include diamond photo (on some formats)', 'Hologram security, cut grade chart'],
    ],
    8: [
      ['Grade', 'Full Name', 'Description'],
      ['FL', 'Flawless', 'No inclusions or blemishes visible under 10x magnification (extremely rare)'],
      ['IF', 'Internally Flawless', 'No internal inclusions; only minor surface blemishes'],
      ['VVS1 / VVS2', 'Very Very Slightly Included', 'Minute inclusions, extremely difficult to detect under 10x magnification'],
      ['VS1 / VS2', 'Very Slightly Included', 'Small inclusions, difficult to see under magnification'],
      ['SI1 / SI2', 'Slightly Included', 'Noticeable inclusions under magnification; may be visible to the naked eye in some cases'],
      ['I1 / I2 / I3', 'Included', 'Obvious inclusions visible to the naked eye; may affect brilliance and durability'],
    ],
    11: [
      ['Shape', 'Description', 'Highlights'],
      ['Round', 'Timeless and circular', 'Maximum brilliance, classic elegance'],
      ['Princess', 'Square with sharp corners', 'Modern and elegant'],
      ['Cushion', 'Square with rounded corners', 'Romantic, vintage-inspired'],
      ['Oval', 'Elongated round', 'Makes fingers appear longer'],
      ['Emerald', 'Rectangular step cuts', 'Sophisticated, showcases clarity'],
      ['Pear', 'Teardrop shape', 'Unique and feminine'],
      ['Marquise', 'Pointed ends', 'Creates the illusion of longer fingers'],
      ['Heart', 'Heart-shaped', 'Romantic and symbolic'],
      ['Radiant', 'Rectangular with brilliant facets', 'Blends sparkle and structure'],
      ['Asscher', 'Square with step cuts', 'Art Deco, vintage charm'],
    ],
  },
};

export function articleTable(block: ContentBlock): ContentBlock {
  if (block.kind !== 'image') return block;
  const match = /knowledge-knowledge-(thai|eng)-docx\/image(\d+)\.png$/.exec(block.src);
  const rows = match && tables[match[1] === 'thai' ? 'th' : 'en'][Number(match[2])];
  return rows ? { kind: 'table', rows } : block;
}
